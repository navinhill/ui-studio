import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { PADEL_CLUB_CONTENT } from "./templates/padel-club/content.ts"
import { PADEL_CLUB_PAGE_ROUTES, resolvePadelClubRoute } from "./templates/padel-club/routes.ts"
import { PADEL_CLUB_MANIFEST } from "./templates/padel-club/manifest.ts"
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