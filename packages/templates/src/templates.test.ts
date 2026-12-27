import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import { PADEL_CLUB_CONTENT } from "./templates/padel-club/content.ts"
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

test("padel-club manifest declares pages, nav, motion and provenance", () => {
  const ids = PADEL_CLUB_MANIFEST.pages.map((page) => page.id)
  assert.deepEqual(ids, ["home", "events", "event-detail", "visit"])
  assert.equal(PADEL_CLUB_MANIFEST.pages.find((page) => page.id === "events")?.kind, "collection")
  assert.equal(PADEL_CLUB_MANIFEST.pages.find((page) => page.id === "event-detail")?.kind, "item")
  assert.ok(PADEL_CLUB_MANIFEST.nav.length >= 6)
  assert.ok(PADEL_CLUB_MANIFEST.motion.includes("marquee"))
  assert.ok(PADEL_CLUB_MANIFEST.motion.includes("circular-text"))
  assert.equal(PADEL_CLUB_MANIFEST.provenance?.origin, "framer-archive")
})

test("content nav mirrors the manifest nav and every slot id is a dotted path", () => {
  assert.deepEqual(PADEL_CLUB_CONTENT.nav, PADEL_CLUB_MANIFEST.nav)
  const ids = listSlotIds(PADEL_CLUB_CONTENT)
  assert.ok(ids.length > 60, `expected a rich slot map, got ${ids.length}`)
  for (const id of ids) assert.match(id, /^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9]+)+$/)
})

test("slot accessors resolve copy, media, lists and structured objects", () => {
  assert.equal(slotString(PADEL_CLUB_CONTENT, "home.hero.titleTop"), "Padel Loves")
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

test("every media ref in the content exists in the template asset store", () => {
  const refs = collectMediaRefs(PADEL_CLUB_CONTENT)
  assert.ok(refs.length >= 25, `expected 25+ media refs, got ${refs.length}`)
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