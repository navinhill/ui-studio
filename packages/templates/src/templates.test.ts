import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { PADEL_CLUB_CONTENT } from "./templates/padel-club/content.ts"
import { PADEL_CLUB_PAGE_ROUTES, resolvePadelClubRoute } from "./templates/padel-club/routes.ts"
import { PADEL_CLUB_MANIFEST } from "./templates/padel-club/manifest.ts"
import { HIVE_CONTENT } from "./templates/hive/content.ts"
import { HIVE_MANIFEST } from "./templates/hive/manifest.ts"
import { HIVE_LEGAL_DOCS, HIVE_PAGE_ROUTES, hiveLegalDocFromAnchor, resolveHiveRoute } from "./templates/hive/routes.ts"
import { RELAY_CONTENT } from "./templates/relay/content.ts"
import { RELAY_MANIFEST } from "./templates/relay/manifest.ts"
import { RELAY_ANCHORS, RELAY_PAGE_ROUTES, resolveRelayRoute } from "./templates/relay/routes.ts"
import { MORPH_CONTENT } from "./templates/morph/content.ts"
import { MORPH_MANIFEST } from "./templates/morph/manifest.ts"
import { MORPH_PAGE_ROUTES, morphDefaultSlug, morphWorkBySlug, resolveMorphRoute } from "./templates/morph/routes.ts"
import { MORROW_CONTENT } from "./templates/morrow/content.ts"
import { MORROW_MANIFEST } from "./templates/morrow/manifest.ts"
import { MORROW_PAGE_IDS, MORROW_PAGE_ROUTES, morrowDefaultSlug, resolveMorrowRoute } from "./templates/morrow/routes.ts"
import { WEDDING_CONTENT } from "./templates/wedding/content.ts"
import { WEDDING_MANIFEST } from "./templates/wedding/manifest.ts"
import { WEDDING_PAGE_ROUTES, resolveWeddingRoute } from "./templates/wedding/routes.ts"
import { FIN_CONTENT } from "./templates/fin/content.ts"
import { FIN_MANIFEST } from "./templates/fin/manifest.ts"
import { FIN_PAGE_ROUTES, resolveFinRoute } from "./templates/fin/routes.ts"
import { MUCHO_CONTENT } from "./templates/mucho/content.ts"
import { MUCHO_MANIFEST } from "./templates/mucho/manifest.ts"
import { MUCHO_PAGE_ROUTES, resolveMuchoRoute } from "./templates/mucho/routes.ts"
import { LISTENING_ROOM_CONTENT } from "./templates/listening-room/content.ts"
import { LISTENING_ROOM_MANIFEST } from "./templates/listening-room/manifest.ts"
import { LISTENING_ROOM_PAGE_ROUTES, resolveListeningRoomRoute } from "./templates/listening-room/routes.ts"
import { TERMINAL_CONTENT } from "./templates/terminal/content.ts"
import { TERMINAL_MANIFEST } from "./templates/terminal/manifest.ts"
import { TERMINAL_PAGE_ROUTES, resolveTerminalRoute } from "./templates/terminal/routes.ts"
import { FORMA_CONTENT } from "./templates/forma/content.ts"
import { FORMA_MANIFEST } from "./templates/forma/manifest.ts"
import { FORMA_PAGE_ROUTES, resolveFormaRoute } from "./templates/forma/routes.ts"
import { AMBER_CONTENT } from "./templates/amber/content.ts"
import { AMBER_MANIFEST } from "./templates/amber/manifest.ts"
import { AMBER_PAGE_ROUTES, resolveAmberRoute } from "./templates/amber/routes.ts"
import { STUBWORK_CONTENT } from "./templates/stubwork/content.ts"
import { STUBWORK_MANIFEST } from "./templates/stubwork/manifest.ts"
import { STUBWORK_PAGE_ROUTES, resolveStubworkRoute } from "./templates/stubwork/routes.ts"
import { DENTAO_CONTENT } from "./templates/dentao/content.ts"
import { DENTAO_MANIFEST } from "./templates/dentao/manifest.ts"
import { DENTAO_PAGE_ROUTES, resolveDentaoRoute } from "./templates/dentao/routes.ts"
import { ALBA_CONTENT } from "./templates/alba/content.ts"
import { ALBA_MANIFEST } from "./templates/alba/manifest.ts"
import { ALBA_PAGE_ROUTES, resolveAlbaRoute } from "./templates/alba/routes.ts"
import { STERLING_CONTENT } from "./templates/sterling/content.ts"
import { STERLING_MANIFEST } from "./templates/sterling/manifest.ts"
import { STERLING_PAGE_ROUTES, resolveSterlingRoute } from "./templates/sterling/routes.ts"
import { KALMO_CONTENT } from "./templates/kalmo/content.ts"
import { KALMO_MANIFEST } from "./templates/kalmo/manifest.ts"
import { KALMO_PAGE_ROUTES, resolveKalmoRoute } from "./templates/kalmo/routes.ts"
import { TEMPLATE_CDN_BASE, templateManifestSchema } from "./schema.ts"
import { cloudflareImageUrl, collectMediaRefs, getSlot, listSlotIds, slotList, slotMedia, slotObject, slotString, validateTemplate } from "./slots.ts"
import { TEMPLATE_CATALOG, TEMPLATE_SLUGS, getTemplateCatalogEntry, templatesForArchetype } from "./catalog.ts"
import { HARVESTED_COMPONENTS_CATALOG } from "./harvested/catalog.ts"

function loadMediaManifestKeys(slug: string): Set<string> {
  const manifestPath = path.resolve(import.meta.dirname, "templates", slug, "media-manifest.json")
  if (fs.existsSync(manifestPath)) {
    const parsed = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as { files?: Record<string, unknown> }
    return new Set(Object.keys(parsed.files ?? {}))
  }
  const assetDir = path.resolve(import.meta.dirname, "..", "assets", slug)
  if (!fs.existsSync(assetDir)) return new Set()
  return new Set(fs.readdirSync(assetDir))
}

const hasAssetIn = (slug: string) => {
  const keys = loadMediaManifestKeys(slug)
  return (src: string) => keys.has(src)
}
const hasAsset = hasAssetIn("padel-club")

test("padel-club manifest matches the schema", () => {
  const parsed = templateManifestSchema.safeParse(PADEL_CLUB_MANIFEST)
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues.slice(0, 3)))
  assert.equal(PADEL_CLUB_MANIFEST.slug, "padel-club")
  assert.equal(PADEL_CLUB_MANIFEST.assetBase, `${TEMPLATE_CDN_BASE}/padel-club`)
})

test("padel-club manifest declares every page, nav, motion and provenance", () => {
  const ids = PADEL_CLUB_MANIFEST.pages.map((page) => page.id)
  assert.deepEqual(ids, [
    "home",
    "courts",
    "coaching",
    "coaches",
    "coach-detail",
    "memberships",
    "events",
    "event-detail",
    "about",
    "visit",
    "legal",
    "not-found",
  ])
  const kind = (id: string) => PADEL_CLUB_MANIFEST.pages.find((page) => page.id === id)?.kind
  assert.equal(kind("coaches"), "collection")
  assert.equal(kind("coach-detail"), "item")
  assert.equal(kind("events"), "collection")
  assert.equal(kind("event-detail"), "item")
  assert.equal(kind("legal"), "item")
  assert.ok(PADEL_CLUB_MANIFEST.nav.length >= 6)
  assert.ok(PADEL_CLUB_MANIFEST.motion.includes("marquee"))
  assert.ok(PADEL_CLUB_MANIFEST.motion.includes("circular-text"))
  assert.equal(PADEL_CLUB_MANIFEST.provenance?.origin, "framer-archive")
})

test("every manifest page has a route and every nav link resolves to a real page", () => {
  for (const page of PADEL_CLUB_MANIFEST.pages) {
    assert.ok(PADEL_CLUB_PAGE_ROUTES[page.id as keyof typeof PADEL_CLUB_PAGE_ROUTES], `missing route for ${page.id}`)
  }
  for (const item of PADEL_CLUB_MANIFEST.nav) {
    const resolved = resolvePadelClubRoute(item.href)
    assert.notEqual(resolved.page, "not-found", `nav link ${item.href} resolves to 404`)
  }
})

test("route resolver handles static paths, CMS slugs, anchors and misses", () => {
  assert.deepEqual(resolvePadelClubRoute("/"), { page: "home" })
  assert.deepEqual(resolvePadelClubRoute("/courts"), { page: "courts" })
  assert.deepEqual(resolvePadelClubRoute("/visit#book"), { page: "visit" })
  assert.deepEqual(resolvePadelClubRoute("/coach"), { page: "coaches" })
  assert.deepEqual(resolvePadelClubRoute("/coach/elena-brooks"), { page: "coach-detail", slug: "elena-brooks" })
  assert.deepEqual(resolvePadelClubRoute("/event/winter-americano"), { page: "event-detail", slug: "winter-americano" })
  assert.deepEqual(resolvePadelClubRoute("/legal/terms"), { page: "legal", slug: "terms" })
  assert.deepEqual(resolvePadelClubRoute("/legal/empty-item"), { page: "legal", slug: "" })
  assert.deepEqual(resolvePadelClubRoute("/does-not-exist"), { page: "not-found" })
})

test("content nav mirrors the manifest nav and every slot id is a dotted path", () => {
  assert.deepEqual(PADEL_CLUB_CONTENT.nav, PADEL_CLUB_MANIFEST.nav)
  const ids = listSlotIds(PADEL_CLUB_CONTENT)
  assert.ok(ids.length > 140, `expected a rich slot map, got ${ids.length}`)
  for (const id of ids) assert.match(id, /^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9]+)+$/)
})

test("slot accessors resolve copy, media, lists and structured objects", () => {
  assert.equal(slotString(PADEL_CLUB_CONTENT, "home.hero.titleTop"), "Padel Loves")
  assert.equal(slotString(PADEL_CLUB_CONTENT, "courts.hero.titleAccent"), "Padel")
  assert.equal(getSlot(PADEL_CLUB_CONTENT, "missing.slot"), undefined)
  assert.equal(slotString(PADEL_CLUB_CONTENT, "missing.slot", "fallback"), "fallback")
  const bg = slotMedia(PADEL_CLUB_CONTENT, "home.hero.bg")
  assert.equal(bg?.src, "texture-blue.jpg")
  const cards = slotList<{ name: string }>(PADEL_CLUB_CONTENT, "home.club.cards")
  assert.equal(cards.length, 4)
  const quick = slotObject<{ rows: unknown[] }>(PADEL_CLUB_CONTENT, "home.hero.quick")
  assert.equal(quick?.rows.length, 3)
  const events = slotList<{ slug: string; image: { src: string } }>(PADEL_CLUB_CONTENT, "events.items")
  assert.equal(events.length, 8)
  assert.ok(events.every((event) => event.slug && event.image.src.startsWith("event-")))
})

test("CMS collections: coaches, legal documents and memberships are complete", () => {
  const coaches = slotList<{ slug: string; name: string; bio: string[]; image: { src: string } }>(PADEL_CLUB_CONTENT, "coachDetail.coaches")
  assert.equal(coaches.length, 6)
  assert.deepEqual(
    coaches.map((coach) => coach.slug),
    ["marcus-reyes", "elena-brooks", "jordan-pierce", "patricia-holt", "maya-okafor", "hannah-cole"],
  )
  for (const coach of coaches) {
    assert.ok(coach.bio.length >= 3, `${coach.name} needs a multi-paragraph bio`)
    assert.ok(hasAsset(coach.image.src), `missing coach portrait ${coach.image.src}`)
  }
  const legal = slotList<{ slug: string; title: string; blocks: Array<{ kind: string }> }>(PADEL_CLUB_CONTENT, "legal.documents")
  assert.deepEqual(legal.map((doc) => doc.slug), ["privacy", "terms"])
  assert.ok(legal.every((doc) => doc.blocks.some((block) => block.kind === "h2") && doc.blocks.some((block) => block.kind === "ul")))
  const tiers = slotList<{ name: string; features: string[] }>(PADEL_CLUB_CONTENT, "memberships.plans.tiers")
  assert.equal(tiers.length, 3)
  assert.ok(tiers.every((tier) => tier.features.length >= 3))
  const rows = slotList<{ label: string; values: string[] }>(PADEL_CLUB_CONTENT, "memberships.compare.rows")
  assert.equal(rows.length, 8)
  assert.ok(rows.every((row) => row.values.length === 3))
})

test("every media ref in the content exists in the template asset store", () => {
  const refs = collectMediaRefs(PADEL_CLUB_CONTENT)
  assert.ok(refs.length >= 45, `expected 45+ media refs, got ${refs.length}`)
  const issues = validateTemplate(PADEL_CLUB_MANIFEST, PADEL_CLUB_CONTENT, { hasAsset })
  const errors = issues.filter((issue) => issue.level === "error")
  assert.deepEqual(errors, [])
  for (const ref of refs) assert.ok(hasAsset(ref.media.src), `missing asset ${ref.media.src} for ${ref.id}`)
})

test("validateTemplate flags missing assets", () => {
  const issues = validateTemplate(PADEL_CLUB_MANIFEST, PADEL_CLUB_CONTENT, { hasAsset: () => false })
  assert.ok(issues.some((issue) => issue.level === "error" && issue.message.includes("missing asset")))
})

test("event detail facts cover the featured event", () => {
  const detail = slotObject<{ slug: string; title: string; facts: Array<{ label: string; value: string }> }>(PADEL_CLUB_CONTENT, "eventDetail.event")
  assert.equal(detail?.slug, "spring-doubles-open")
  assert.equal(detail?.title, "Spring Doubles Open")
  assert.equal(detail?.facts.length, 6)
})

/* ------------------------------------------------------------------ */
/* Every built-in template shares the same contract                    */
/* ------------------------------------------------------------------ */

interface TemplateFixture {
  slug: string
  manifest: typeof PADEL_CLUB_MANIFEST
  content: typeof PADEL_CLUB_CONTENT
  routes: Record<string, string>
  minSlots: number
  isMiss: (href: string) => boolean
}

const BUILT_IN_TEMPLATES: TemplateFixture[] = [
  {
    slug: "padel-club",
    manifest: PADEL_CLUB_MANIFEST,
    content: PADEL_CLUB_CONTENT,
    routes: PADEL_CLUB_PAGE_ROUTES,
    minSlots: 140,
    isMiss: (href) => resolvePadelClubRoute(href).page === "not-found",
  },
  {
    slug: "hive",
    manifest: HIVE_MANIFEST,
    content: HIVE_CONTENT,
    routes: HIVE_PAGE_ROUTES,
    minSlots: 35,
    isMiss: (href) => resolveHiveRoute(href).page === "not-found",
  },
  {
    slug: "relay",
    manifest: RELAY_MANIFEST,
    content: RELAY_CONTENT,
    routes: RELAY_PAGE_ROUTES,
    minSlots: 35,
    isMiss: (href) => resolveRelayRoute(href).page === "not-found",
  },
  {
    slug: "morph",
    manifest: MORPH_MANIFEST,
    content: MORPH_CONTENT,
    routes: MORPH_PAGE_ROUTES,
    minSlots: 70,
    isMiss: (href) => resolveMorphRoute(href).page === "not-found",
  },
  {
    slug: "morrow",
    manifest: MORROW_MANIFEST,
    content: MORROW_CONTENT,
    routes: MORROW_PAGE_ROUTES,
    minSlots: 110,
    isMiss: (href) => resolveMorrowRoute(href).page === "not-found",
  },
  {
    slug: "wedding",
    manifest: WEDDING_MANIFEST,
    content: WEDDING_CONTENT,
    routes: WEDDING_PAGE_ROUTES,
    minSlots: 20,
    isMiss: (href) => resolveWeddingRoute(href).page === "not-found",
  },
  {
    slug: "fin",
    manifest: FIN_MANIFEST,
    content: FIN_CONTENT,
    routes: FIN_PAGE_ROUTES,
    minSlots: 20,
    isMiss: (href) => resolveFinRoute(href).page === "not-found",
  },
  {
    slug: "mucho",
    manifest: MUCHO_MANIFEST,
    content: MUCHO_CONTENT,
    routes: MUCHO_PAGE_ROUTES,
    minSlots: 40,
    isMiss: (href) => resolveMuchoRoute(href).page === "not-found",
  },
  {
    slug: "listening-room",
    manifest: LISTENING_ROOM_MANIFEST,
    content: LISTENING_ROOM_CONTENT,
    routes: LISTENING_ROOM_PAGE_ROUTES,
    minSlots: 25,
    isMiss: (href) => resolveListeningRoomRoute(href).page === "not-found",
  },
  {
    slug: "terminal",
    manifest: TERMINAL_MANIFEST,
    content: TERMINAL_CONTENT,
    routes: TERMINAL_PAGE_ROUTES,
    minSlots: 25,
    isMiss: (href) => resolveTerminalRoute(href).page === "not-found",
  },
  {
    slug: "forma",
    manifest: FORMA_MANIFEST,
    content: FORMA_CONTENT,
    routes: FORMA_PAGE_ROUTES,
    minSlots: 25,
    isMiss: (href) => resolveFormaRoute(href).page === "not-found",
  },
  {
    slug: "amber",
    manifest: AMBER_MANIFEST,
    content: AMBER_CONTENT,
    routes: AMBER_PAGE_ROUTES,
    minSlots: 25,
    isMiss: (href) => resolveAmberRoute(href).page === "not-found",
  },
  {
    slug: "stubwork",
    manifest: STUBWORK_MANIFEST,
    content: STUBWORK_CONTENT,
    routes: STUBWORK_PAGE_ROUTES,
    minSlots: 25,
    isMiss: (href) => resolveStubworkRoute(href).page === "not-found",
  },
  {
    slug: "dentao",
    manifest: DENTAO_MANIFEST,
    content: DENTAO_CONTENT,
    routes: DENTAO_PAGE_ROUTES,
    minSlots: 50,
    isMiss: (href) => resolveDentaoRoute(href).page === "not-found",
  },
  {
    slug: "alba",
    manifest: ALBA_MANIFEST,
    content: ALBA_CONTENT,
    routes: ALBA_PAGE_ROUTES,
    minSlots: 50,
    isMiss: (href) => resolveAlbaRoute(href).page === "not-found",
  },
  {
    slug: "sterling",
    manifest: STERLING_MANIFEST,
    content: STERLING_CONTENT,
    routes: STERLING_PAGE_ROUTES,
    minSlots: 40,
    isMiss: (href) => resolveSterlingRoute(href).page === "not-found",
  },
  {
    slug: "kalmo",
    manifest: KALMO_MANIFEST,
    content: KALMO_CONTENT,
    routes: KALMO_PAGE_ROUTES,
    minSlots: 50,
    isMiss: (href) => resolveKalmoRoute(href).page === "not-found",
  },
]

for (const fixture of BUILT_IN_TEMPLATES) {
  const { slug, manifest, content } = fixture

  test(`${slug}: manifest matches the schema, pages are routable and nav links resolve`, () => {
    const parsed = templateManifestSchema.safeParse(manifest)
    assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues.slice(0, 3)))
    assert.equal(manifest.slug, slug)
    assert.equal(manifest.assetBase, `${TEMPLATE_CDN_BASE}/${slug}`)
    assert.equal(manifest.provenance?.origin, "framer-archive")
    assert.ok(manifest.provenance?.notice, `${slug}: provenance.notice should be declared`)
    assert.ok(manifest.pages.length >= 2)
    for (const page of manifest.pages) {
      assert.ok(fixture.routes[page.id], `${slug}: missing route for page ${page.id}`)
      assert.ok(page.sections.length > 0, `${slug}: page ${page.id} lists no sections`)
    }
    for (const item of manifest.nav) {
      assert.equal(fixture.isMiss(item.href), false, `${slug}: nav link ${item.href} resolves to 404`)
    }
  })

  test(`${slug}: content mirrors the manifest nav, uses dotted slots and passes validation`, () => {
    assert.deepEqual(content.nav, manifest.nav)
    const ids = listSlotIds(content)
    assert.ok(ids.length >= fixture.minSlots, `${slug}: expected ${fixture.minSlots}+ slots, got ${ids.length}`)
    for (const id of ids) assert.match(id, /^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9]+)*$/, `${slug}: bad slot id ${id}`)
    const issues = validateTemplate(manifest, content, { hasAsset: hasAssetIn(slug) })
    assert.deepEqual(issues.filter((issue) => issue.level === "error"), [])
    assert.ok(loadMediaManifestKeys(slug).size > 0, `${slug}: media-manifest.json missing or empty`)
    assert.ok(manifest.suggestedPreset, `${slug}: manifest should declare a suggestedPreset`)
  })

  test(`${slug}: every media ref exists in the asset store`, () => {
    const has = hasAssetIn(slug)
    const refs = collectMediaRefs(content)
    for (const ref of refs) assert.ok(has(ref.media.src), `${slug}: missing asset ${ref.media.src} for ${ref.id}`)
  })
}

test("hive: legal documents are tabbed by anchor and unknown routes fall to 404", () => {
  assert.deepEqual(HIVE_LEGAL_DOCS, ["terms", "privacy", "cookies"])
  assert.deepEqual(resolveHiveRoute("/"), { page: "home" })
  assert.deepEqual(resolveHiveRoute("/pricing"), { page: "pricing" })
  assert.deepEqual(resolveHiveRoute("/legal#privacy"), { page: "legal", anchor: "privacy" })
  assert.equal(hiveLegalDocFromAnchor("privacy-2"), "privacy")
  assert.equal(hiveLegalDocFromAnchor("nope"), undefined)
  assert.deepEqual(resolveHiveRoute("/nope"), { page: "not-found" })
  assert.equal(HIVE_MANIFEST.suggestedPreset, "hive")
  assert.ok(HIVE_MANIFEST.motion.includes("scroll-progress"))
  const docs = slotList<{ slug: string; title: string }>(HIVE_CONTENT, "legal.docs")
  assert.deepEqual(docs.map((doc) => doc.slug), ["terms", "privacy", "cookies"])
})

test("relay: one-page anchors, 404 fallback and pricing/faq content", () => {
  assert.deepEqual(resolveRelayRoute("#pricing"), { page: "home", anchor: "pricing" })
  assert.deepEqual(resolveRelayRoute("/#faq"), { page: "home", anchor: "faq" })
  assert.deepEqual(resolveRelayRoute("/404"), { page: "not-found" })
  assert.deepEqual(resolveRelayRoute("/unknown"), { page: "not-found" })
  for (const anchor of RELAY_ANCHORS) {
    const resolved = resolveRelayRoute("#" + anchor)
    assert.equal(resolved.page, "home")
    if (anchor !== "top") assert.equal(resolved.anchor, anchor)
  }
  assert.equal(RELAY_MANIFEST.suggestedPreset, "relay-saas")
  assert.equal(slotList(RELAY_CONTENT, "home.pricing.plans").length, 3)
  assert.ok(slotList(RELAY_CONTENT, "home.faq.items").length >= 4)
  assert.equal(slotList(RELAY_CONTENT, "home.value.cards").length, 3)
})

test("morph: CMS case-study slugs, default slug and 404 fallback", () => {
  const works = slotList<{ slug: string; title: string }>(MORPH_CONTENT, "work.items")
  assert.deepEqual(
    works.map((work) => work.slug),
    ["agent-on-shift", "three-tap-claim", "safe-to-spend", "calm-queue"],
  )
  assert.equal(morphDefaultSlug("work-detail", MORPH_CONTENT), "agent-on-shift")
  assert.equal(morphDefaultSlug("home", MORPH_CONTENT), undefined)
  assert.equal(morphWorkBySlug("calm-queue", MORPH_CONTENT)?.title, "Calm Queue")
  assert.equal(morphWorkBySlug("no-such-work", MORPH_CONTENT), undefined)
  assert.deepEqual(resolveMorphRoute("/"), { page: "home" })
  assert.deepEqual(resolveMorphRoute("/work"), { page: "work" })
  assert.deepEqual(resolveMorphRoute("/work/calm-queue#chapters"), { page: "work-detail", slug: "calm-queue" })
  assert.deepEqual(resolveMorphRoute("/work/unknown"), { page: "not-found" })
  assert.deepEqual(resolveMorphRoute("/guide"), { page: "guide" })
  assert.deepEqual(resolveMorphRoute("/nope"), { page: "not-found" })
  assert.equal(MORPH_MANIFEST.suggestedPreset, "morph")
  assert.ok(MORPH_MANIFEST.motion.includes("pixel-wipe"))
  assert.ok(MORPH_MANIFEST.motion.includes("grain"))
})

test("morrow: CMS collections, default slugs, anchors and 404 fallback", () => {
  assert.equal(MORROW_PAGE_IDS.length, 15)
  assert.equal(MORROW_MANIFEST.suggestedPreset, "morrow")
  const services = slotList<{ slug: string; name: string }>(MORROW_CONTENT, "services.items")
  const cases = slotList<{ slug: string; brand: string }>(MORROW_CONTENT, "cases.items")
  const posts = slotList<{ slug: string; title: string }>(MORROW_CONTENT, "posts.items")
  const roles = slotList<{ slug: string; title: string }>(MORROW_CONTENT, "roles.items")
  assert.equal(services.length, 6)
  assert.equal(cases.length, 6)
  assert.equal(posts.length, 9)
  assert.equal(roles.length, 4)
  assert.equal(morrowDefaultSlug("service-detail", MORROW_CONTENT), services[0]?.slug)
  assert.equal(morrowDefaultSlug("case-detail", MORROW_CONTENT), cases[0]?.slug)
  assert.equal(morrowDefaultSlug("post-detail", MORROW_CONTENT), posts[0]?.slug)
  assert.equal(morrowDefaultSlug("role-detail", MORROW_CONTENT), roles[0]?.slug)
  assert.equal(morrowDefaultSlug("home", MORROW_CONTENT), undefined)
  assert.deepEqual(resolveMorrowRoute("#faq"), { page: "home" })
  assert.deepEqual(resolveMorrowRoute("/services/"), { page: "services" })
  assert.deepEqual(resolveMorrowRoute("/services/growth-strategy#deliverables"), { page: "service-detail", slug: "growth-strategy" })
  assert.deepEqual(resolveMorrowRoute("/work/norrbrook?ref=home"), { page: "case-detail", slug: "norrbrook" })
  assert.deepEqual(resolveMorrowRoute("/insights/" + posts[0]?.slug), { page: "post-detail", slug: posts[0]?.slug })
  assert.deepEqual(resolveMorrowRoute("/careers/" + roles[0]?.slug), { page: "role-detail", slug: roles[0]?.slug })
  assert.deepEqual(resolveMorrowRoute("/privacy"), { page: "privacy" })
  assert.deepEqual(resolveMorrowRoute("/nope"), { page: "not-found" })
})

test("TEMPLATE_CATALOG and cloudflareImageUrl helpers stay coherent", () => {
  assert.deepEqual(TEMPLATE_SLUGS, [
    "padel-club",
    "morrow",
    "hive",
    "morph",
    "relay",
    "wedding",
    "fin",
    "mucho",
    "listening-room",
    "terminal",
    "forma",
    "amber",
    "stubwork",
    "dentao",
    "alba",
    "sterling",
    "kalmo",
  ])
  assert.equal(TEMPLATE_CATALOG.length, 17)
  assert.equal(getTemplateCatalogEntry("padel-club")?.component, "PadelClubTemplate")
  assert.equal(templatesForArchetype("website").length, 17)
  assert.ok(templatesForArchetype("store").some((entry) => entry.slug === "kalmo"))
  assert.ok(templatesForArchetype("studio").some((entry) => entry.slug === "wedding"))
  assert.equal(
    cloudflareImageUrl(`${TEMPLATE_CDN_BASE}/padel-club/texture-blue.jpg`, { width: 800 }),
    "https://ui-studio-media.navinhill.com/cdn-cgi/image/width=800,quality=82,format=auto,fit=scale-down/templates/padel-club/texture-blue.jpg",
  )
  assert.equal(cloudflareImageUrl(`${TEMPLATE_CDN_BASE}/hive/logo.svg`, { width: 800 }), null)
  assert.equal(cloudflareImageUrl("/templates/padel-club/texture-blue.jpg", { width: 800 }), null)
})

test("HARVESTED_COMPONENTS_CATALOG covers all 8 harvested modules with valid source files", () => {
  assert.equal(HARVESTED_COMPONENTS_CATALOG.length, 8)
  const slugs = new Set(HARVESTED_COMPONENTS_CATALOG.map((item) => item.slug))
  assert.equal(slugs.size, 8)
  const repoRoot = path.resolve(import.meta.dirname, "../../..")
  for (const item of HARVESTED_COMPONENTS_CATALOG) {
    assert.ok(item.exports.length > 0, `${item.slug}: expected exports`)
    assert.ok(item.notice.length > 0, `${item.slug}: expected provenance notice`)
    assert.ok(fs.existsSync(path.join(repoRoot, item.file)), `${item.slug}: missing source file ${item.file}`)
  }
})
