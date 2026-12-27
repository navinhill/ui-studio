import assert from "node:assert/strict"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { chromium } from "playwright"

const app = path.resolve(import.meta.dirname, "..")
const outDir = path.join(app, "artifacts/ascii")
const url = process.env.STUDIO_URL ?? "http://127.0.0.1:4330"
await mkdir(outDir, { recursive: true })

const browser = await chromium.launch({ channel: "chrome", headless: true })
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
const page = await context.newPage()

const errors = []
page.on("pageerror", (e) => errors.push("PAGE " + e.message))
page.on("console", (m) => { if (m.type() === "error") errors.push("CONSOLE " + m.text()) })
page.on("requestfailed", (r) => {
  if (r.failure()?.errorText !== "net::ERR_ABORTED") errors.push("REQUEST " + r.url() + " " + r.failure()?.errorText)
})
page.on("response", (r) => { if (r.status() >= 400) errors.push("HTTP " + r.status() + " " + r.url()) })

const shot = (name) => page.screenshot({ path: path.join(outDir, name), animations: "disabled" })

try {
  // 1. Navin Teal default theme + ThemePicker ordering (no "Default" label)
  await page.goto(url + "/#/components/button")
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.waitForFunction(() => document.querySelector("main h1")?.textContent === "Button")

  const primary = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--primary").trim())
  assert.match(primary, /^oklch\(0\.495 0\.064 196\.701\)$/, "default --primary should be Navin Teal, got " + primary)

  await page.getByRole("button", { name: "Open workbench" }).click()
  await page.locator("[data-workbench]").waitFor()
  const themeTrigger = page.getByRole("button", { name: "Themes", exact: true })
  assert.equal((await themeTrigger.innerText()).trim(), "Navin Teal")
  await themeTrigger.click()
  const popup = page.locator('[aria-label="Themes options"]')
  await popup.waitFor()
  assert.equal(await popup.getByRole("option", { name: "Default", exact: true }).count(), 0, "no Default option in ThemePicker")
  const navinOptions = await popup.locator('[role="group"][aria-label="navin_hill"] [role="option"]').allInnerTexts()
  assert.deepEqual(navinOptions.map((s) => s.trim()), ["Navin Teal", "Navin Rose", "Navin Amber"])
  await shot("01-navin-teal-picker.png")
  await page.keyboard.press("Escape")
  await page.getByRole("button", { name: "Close workbench" }).click()
  console.log("PASS 1: Navin Teal default + ThemePicker ordering")

  // 2. ASCII Studio (#/builders/ascii)
  await page.goto(url + "/#/builders/ascii")
  await page.locator("[data-ascii-builder]").waitFor()
  await page.waitForTimeout(700)

  const wandCount = await page.locator("svg.lucide-wand, svg.lucide-wand-2, svg.lucide-wand-sparkles").count()
  assert.equal(wandCount, 0, "no magic wand icons allowed")
  await shot("02-ascii-builder-scenes.png")

  await page.getByRole("button", { name: "Image", exact: true }).click()
  await page.waitForTimeout(700)
  await shot("03-ascii-builder-image.png")

  await page.getByRole("button", { name: "Banner", exact: true }).click()
  await page.waitForTimeout(500)
  await shot("04-ascii-builder-banner.png")

  await page.getByRole("button", { name: "Show code", exact: true }).click()
  await page.waitForTimeout(300)
  assert.ok((await page.locator("[data-ascii-builder] pre").innerText()).length > 20, "code view renders snippet")
  await page.getByRole("button", { name: "Show canvas preview", exact: true }).click()
  console.log("PASS 2: ASCII Studio (Scenes, Image, Banner, Code)")

  // 3. Dedicated ASCII catalog pages (#/ascii/ascii-*)
  for (const [slug, title] of [
    ["ascii-scenes", "Scenes & Landmarks"],
    ["ascii-components", "Components & Widgets"],
    ["ascii-charts", "Charts & Telemetry"],
    ["ascii-logos", "Logos, Brands & Distros"],
    ["ascii-generative", "3D, Physics, Nature & FX"],
  ]) {
    await page.goto(url + "/#/ascii/" + slug)
    await page.waitForFunction((expected) => document.querySelector("main h1")?.textContent === expected, title)
    await page.waitForFunction(() => document.querySelectorAll("main canvas, main pre").length > 0)
    const cards = await page.locator("main canvas, main pre").count()
    assert.ok(cards > 0, `expected rendered ASCII cards on #/ascii/${slug}, got ${cards}`)
  }
  await page.goto(url + "/#/ascii/ascii-scenes")
  await page.waitForFunction(() => document.querySelector("main h1")?.textContent === "Scenes & Landmarks")
  await page.waitForTimeout(600)
  await shot("05-ascii-catalog-scenes.png")

  await page.getByRole("button", { name: "Theme", exact: true }).click()
  await page.waitForTimeout(350)
  await page.locator('main button[aria-label^="Inspect "]').first().click()
  await page.waitForTimeout(450)
  await shot("06-ascii-catalog-inspector.png")
  await page.keyboard.press("Escape")
  console.log("PASS 3: Dedicated ASCII catalog (all 5 subgroups + Theme recolor + Inspector)")

  // 4. Visual Builder ASCII Art & Telemetry block
  await page.goto(url + "/#/builders/studio")
  const leftAside = page.locator('aside[aria-label="Elements and layers panel"]')
  await leftAside.waitFor()
  await page.waitForTimeout(500)
  const elementsTab = leftAside.getByRole("button", { name: /Elements/i }).first()
  if (await elementsTab.count()) {
    await elementsTab.click()
    await page.waitForTimeout(250)
  }
  const searchInput = leftAside.locator('input[type="search"], input[placeholder*="Search"], input[placeholder*="Filter"]').first()
  if (await searchInput.count()) {
    await searchInput.fill("ASCII")
    await page.waitForTimeout(300)
  }
  const asciiBlockBtn = leftAside.getByText("ASCII Art & Telemetry", { exact: false }).first()
  assert.ok(await asciiBlockBtn.count() > 0, "ASCII Art & Telemetry block should appear in Visual Builder palette")
  await asciiBlockBtn.click()
  await page.waitForTimeout(700)
  await shot("07-visual-builder-ascii-block.png")
  console.log("PASS 4: Visual Builder exposes and inserts ASCII Art & Telemetry block")

  assert.deepEqual(errors, [], "unexpected browser errors: " + JSON.stringify(errors))
  await writeFile(path.join(outDir, "report.json"), JSON.stringify({ ok: true, errors }, null, 2) + "\n")
  console.log("PASS: all Navin Teal & ASCII Studio browser checks passed")
} finally {
  await browser.close()
}
