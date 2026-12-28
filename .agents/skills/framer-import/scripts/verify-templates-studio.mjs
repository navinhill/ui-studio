import puppeteer from "puppeteer-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const slug = process.argv[2];
const presetId = process.argv[3] || "";
const onlyArg = process.argv[4] || "";
const base = process.argv[5] || "http://127.0.0.1:4330";
if (!slug) {
  console.error("usage: node verify-templates-studio.mjs <slug> [presetId] [onlyLabelsCsv] [baseUrl]");
  process.exit(2);
}
const OUT = path.join(os.tmpdir(), "ui-studio-template-verify");
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") {
    const t = m.text();
    if (!/PostHog|net::ERR_ABORTED|favicon|ResizeObserver/.test(t)) errors.push(t.slice(0, 300));
  }
});
page.on("pageerror", (e) => errors.push("pageerror: " + String(e).slice(0, 300)));

async function applyPresetViaChip() {
  if (!presetId) return false;
  const clicked = await page.evaluate(() => {
    const chip = document.querySelector('.studio-workspace-main button[aria-label*="theme preset"]');
    if (!chip) return false;
    if (chip.getAttribute("aria-pressed") !== "true") chip.click();
    return true;
  });
  if (clicked) await new Promise((r) => setTimeout(r, 450));
  if (process.env.DARK === "1") await page.evaluate(() => document.documentElement.classList.add("dark"));
  return clicked;
}

async function clickButton(text, exact = true) {
  const ok = await page.evaluate(
    (label, isExact) => {
      const norm = (s) => s.replace(/\s+/g, " ").trim();
      const main = document.querySelector(".studio-workspace-main");
      const root = main?.querySelector(".min-h-screen");
      const buttons = [...(main ? main.querySelectorAll("button[aria-pressed]") : document.querySelectorAll("button"))].filter(
        (el) => !root || !root.contains(el),
      );
      const b = buttons.find(
        (el) => (isExact ? norm(el.textContent) === label : norm(el.textContent).includes(label)) || el.getAttribute("aria-label") === label,
      );
      if (!b) return false;
      b.click();
      return true;
    },
    text,
    exact,
  );
  if (!ok) throw new Error("button not found: " + text);
  await new Promise((r) => setTimeout(r, 850));
}

async function settleScroll() {
  await page.evaluate(async () => {
    const main = document.querySelector(".studio-workspace-main");
    const scroller = main && main.scrollHeight > main.clientHeight + 20 ? main : document.scrollingElement;
    const step = Math.round((scroller.clientHeight || 800) * 0.68);
    const max = (scroller === document.scrollingElement ? document.documentElement.scrollHeight : scroller.scrollHeight) - scroller.clientHeight;
    for (let y = 0; y <= max; y += step) {
      if (scroller === document.scrollingElement) window.scrollTo(0, y);
      else scroller.scrollTop = y;
      await new Promise((r) => setTimeout(r, 60));
    }
    if (scroller === document.scrollingElement) window.scrollTo(0, 0);
    else scroller.scrollTop = 0;
    await new Promise((r) => setTimeout(r, 350));
  });
}

async function measure() {
  return page.evaluate(async () => {
    const root = document.querySelector(".studio-workspace-main .min-h-screen");
    if (!root) return { error: "no template root" };
    const imgs = [...root.querySelectorAll("img")];
    // Wait briefly for lazy images scrolled into view to finish decoding
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((res) => {
              const t = setTimeout(res, 2500);
              img.addEventListener("load", () => { clearTimeout(t); res(); }, { once: true });
              img.addEventListener("error", () => { clearTimeout(t); res(); }, { once: true });
            }),
      ),
    );
    const h1 = root.querySelector("h1");
    const mainEl = root.querySelector("main");
    return {
      h1: h1 ? h1.innerText.replace(/\s+/g, " ").trim().slice(0, 90) : null,
      height: mainEl ? Math.round(mainEl.getBoundingClientRect().height) : 0,
      imgs: imgs.length,
      cdnImgs: imgs.filter((i) => (i.currentSrc || i.src || "").includes("ui-studio-media.navinhill.com")).length,
      broken: imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.getAttribute("src")).slice(0, 6),
      sections: root.querySelectorAll("main section").length,
    };
  });
}

await page.goto(base + "/#/templates/" + slug, { waitUntil: "networkidle2", timeout: 90000 });
await page.waitForSelector(".studio-workspace-main .min-h-screen", { timeout: 45000 });
await new Promise((r) => setTimeout(r, 900));
const presetApplied = await applyPresetViaChip();

const tabs = await page.evaluate(() => {
  const main = document.querySelector(".studio-workspace-main");
  const root = main?.querySelector(".min-h-screen");
  if (!main || !root) return [];
  const norm = (x) => (x || "").replace(/\s+/g, " ").trim();
  const rows = new Map();
  for (const b of main.querySelectorAll("button[aria-pressed]")) {
    if (root.contains(b)) continue;
    if ((b.getAttribute("aria-label") || "").includes("theme preset")) continue;
    const text = norm(b.textContent);
    if (!text) continue;
    const parent = b.parentElement;
    if (!rows.has(parent)) rows.set(parent, []);
    rows.get(parent).push(text);
  }
  let best = [];
  for (const list of rows.values()) if (list.length > best.length) best = list;
  return best;
});

const only = onlyArg ? onlyArg.split(",") : null;
const results = [];
for (const tab of tabs) {
  if (only && !only.includes(tab)) continue;
  await clickButton(tab);
  await settleScroll();
  const m = await measure();
  const row = { slug, preset: presetApplied ? presetId : null, page: tab, ...m };
  results.push(row);
  console.log(JSON.stringify(row));
}

const brokenTotal = results.reduce((acc, r) => acc + (r.broken?.length || 0), 0);
const ok = errors.length === 0 && brokenTotal === 0;
fs.writeFileSync(
  path.join(OUT, "report-" + slug + (process.env.DARK === "1" ? "-dark" : "") + ".json"),
  JSON.stringify({ ok, slug, presetApplied, tabs, results, errors }, null, 2),
);
console.log(JSON.stringify({ ok, slug, pagesChecked: results.length, brokenTotal, errorCount: errors.length }));
await browser.close();
if (!ok) process.exit(1);
