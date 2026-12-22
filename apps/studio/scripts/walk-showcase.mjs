import { readFile, mkdir, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { chromium } from "playwright"

const app = path.resolve(import.meta.dirname, "..")
const url = process.env.STUDIO_URL ?? "http://127.0.0.1:4330"
const out = path.join(app, "artifacts/showcase-walk")
const shots = path.join(out, "screenshots")
const catalog = JSON.parse(await readFile(path.join(app, "src/catalog/generated.json"), "utf8"))
const curated = JSON.parse(await readFile(path.join(app, "src/showcase/curated-groups.json"), "utf8"))
// Curated groups (shells, icons) are merged into the sidebar beside the generated shadcn groups.
let routes = [...catalog.groups, ...curated.groups].flatMap((group) => group.items.map((item) => ({
  group: group.id,
  name: item.name,
  title: item.title,
  expected: item.demos.filter((demo) => demo.mountable && !demo.rtl).length,
  blocked: item.demos.filter((demo) => !demo.mountable && !demo.rtl).length,
})))
const filter = process.env.WALK_FILTER?.split(",").filter(Boolean)
if (filter?.length) routes = routes.filter((route) => filter.includes(route.name))
if (!filter?.length) await rm(shots, { recursive: true, force: true })
await mkdir(shots, { recursive: true })
const browser = await chromium.launch({ channel: "chrome", headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
page.setDefaultTimeout(60000)
const errors = new Map(routes.map((route) => [route.name, new Set()]))
let current = ""
const addError = (value) => {
  const bucket = errors.get(current)
  if (bucket) bucket.add(String(value).slice(0, 1200))
}
page.on("pageerror", (error) => addError("PAGE " + error.message))
page.on("console", (message) => { if (message.type() === "error") addError("CONSOLE " + message.text() + " " + (message.location().url ?? "")) })
page.on("requestfailed", (request) => addError("REQUEST " + request.url() + " " + request.failure()?.errorText))
page.on("response", (response) => { if (response.status() >= 400) addError("HTTP " + response.status() + " " + response.url()) })

// Demos mount lazily near the viewport, so sweep the page's scroll region
// top to bottom to bring every deferred demo into range before asserting.
async function sweepDemos() {
  // Mounting a demo can grow the page below the previous bottom, so repeat the
  // sweep until nothing is loading (up to a few passes).
  for (let pass = 0; pass < 8; pass += 1) {
    await page.evaluate(async () => {
      const scroller = document.querySelector(".studio-workspace-main") ?? document.scrollingElement
      const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
      let y = 0
      for (let guard = 0; guard < 240; guard += 1) {
        scroller.scrollTop = y
        await pause(80)
        if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4) break
        y = Math.min(scroller.scrollHeight, y + Math.max(320, Math.floor(scroller.clientHeight * 0.85)))
      }
      scroller.scrollTop = scroller.scrollHeight
      await pause(140)
    })
    const remaining = await page.evaluate(() => document.querySelectorAll('section[data-demo][data-state="loading"]').length)
    if (remaining === 0) break
    await page.waitForTimeout(300)
  }
  await page.waitForFunction(() => document.querySelectorAll('section[data-demo][data-state="loading"]').length === 0, null, { timeout: 60000 })
  await page.evaluate(() => { const scroller = document.querySelector(".studio-workspace-main") ?? document.scrollingElement; scroller.scrollTop = 0 })
}

async function visit(route, capture, index) {
  current = route.name
  await page.evaluate(({ group, name }) => { window.location.hash = "#/" + group + "/" + name }, route)
  await page.waitForFunction((title) => {
    const heads = [...document.querySelectorAll("main h1")]
    return heads.length === 1 && heads[0].textContent.trim() === title && document.title === title + " · ui-studio"
  }, route.title)
  await sweepDemos()
  await page.waitForTimeout(150)
  const state = await page.evaluate(() => ({
    h1: document.querySelector("main h1")?.textContent.trim() ?? "",
    documentTitle: document.title,
    ready: document.querySelectorAll('section[data-demo][data-state="ready"]').length,
    failed: [...document.querySelectorAll('section[data-demo][data-state="error"]')].map((element) => ({
      demo: element.getAttribute("data-demo"),
      error: element.textContent.trim().slice(0, 800),
    })),
    visiblePreviews: [...document.querySelectorAll("section[data-demo] [data-preview]")].filter((element) => {
      const rect = element.getBoundingClientRect()
      return rect.width > 0 && rect.height > 0
    }).length,
  }))
  if (capture) {
    await page.screenshot({
      path: path.join(shots, String(index + 1).padStart(3, "0") + "-" + route.group + "-" + route.name + ".png"),
      animations: "disabled",
    })
  }
  const routeErrors = [...errors.get(route.name)]
  return {
    ...route,
    ...state,
    errors: routeErrors,
    errorCount: routeErrors.length,
    ok: state.h1 === route.title && state.documentTitle === route.title + " · ui-studio" &&
      state.ready === route.expected && state.visiblePreviews === route.expected &&
      state.failed.length === 0 && routeErrors.length === 0,
  }
}

const report = []
try {
  current = routes[0]?.name ?? ""
  await page.goto(url + "/#/")
  await page.locator("main h1").waitFor()
  for (let index = 0; index < routes.length; index += 1) {
    const route = routes[index]
    await visit(route, false, index)
    if ((index + 1) % 10 === 0 || filter) console.log("WARM", index + 1 + "/" + routes.length, route.name)
  }
  for (let index = 0; index < routes.length; index += 1) {
    const result = await visit(routes[index], true, index)
    report.push(result)
    console.log(result.ok ? "PASS" : "FAIL", index + 1 + "/" + routes.length, result.group + "/" + result.name, result.ready + "/" + result.expected)
  }
} catch (error) {
  addError("WALK " + String(error.stack ?? error))
  console.error(error)
} finally {
  const uniqueErrors = [...new Set(report.flatMap((entry) => entry.errors))]
  for (const [name, values] of errors) {
    const entry = report.find((item) => item.name === name)
    if (entry) {
      entry.errors = [...new Set([...entry.errors, ...values])]
      entry.errorCount = entry.errors.length
      entry.ok = entry.ok && entry.errorCount === 0
    } else if (values.size) {
      report.push({ name, h1: "", title: "", ready: 0, expected: 0, failed: [], errors: [...values], errorCount: values.size, ok: false })
    }
  }
  const summary = {
    when: new Date().toISOString(),
    pages: routes.length,
    visited: report.length,
    passed: report.filter((entry) => entry.ok).length,
    failed: report.filter((entry) => !entry.ok).length,
    expectedDemos: routes.reduce((sum, route) => sum + route.expected, 0),
    blockedListed: routes.reduce((sum, route) => sum + route.blocked, 0),
    warmUp: "Every route visited and all demo loaders settled before the screenshot/validation pass.",
    screenshots: shots,
    uniqueErrors: uniqueErrors.slice(0, 100),
  }
  await writeFile(path.join(out, "report.json"), JSON.stringify({ summary, report }, null, 2) + "\n")
  console.log("REPORT", JSON.stringify(summary))
  await browser.close()
  if (report.length !== routes.length || report.some((entry) => !entry.ok)) process.exitCode = 1
}
