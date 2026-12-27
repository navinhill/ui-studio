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
import { templateManifestSchema } from "./schema.ts"
import { collectMediaRefs, getSlot, listSlotIds, slotList, slotMedia, slotObject, slotString, validateTemplate } from "./slots.ts"

const ASSET_DIR = path.resolve(import.meta.dirname, "..", "assets", "padel-club")
const hasAsset = (src: string) => fs.existsSync(path.join(ASSET_DIR, src))

test("padel-club manifest matches the schema", () => {
  const parsed = templateManifestSchema.safeParse(PADEL_CLUB_MANIFEST)
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues.slice(0, 3)))
  assert.equal(PADEL_CLUB_MANIFEST.slug, "padel-club")
  assert.equal(PADEL_CLUB_MANIFEST.assetBase, "/templates/padel-club")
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

const hasAssetIn = (slug: string) => (src: string) => fs.existsSync(path.resolve(import.meta.dirname, "..", "assets", slug, src))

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
]

for (const fixture of BUILT_IN_TEMPLATES) {
  const { slug, manifest, content } = fixture
  const assetDir = path.resolve(import.meta.dirname, "..", "assets", slug)

  test(`${slug}: manifest matches the schema, pages are routable and nav links resolve`, () => {
    const parsed = templateManifestSchema.safeParse(manifest)
    assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues.slice(0, 3)))
    assert.equal(manifest.slug, slug)
    assert.equal(manifest.assetBase, `/templates/${slug}`)
    assert.equal(manifest.provenance?.origin, "framer-archive")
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
    assert.ok(fs.existsSync(assetDir), `${slug}: asset directory missing`)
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
