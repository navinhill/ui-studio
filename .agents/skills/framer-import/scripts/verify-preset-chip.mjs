import puppeteer from "puppeteer-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../../..");
const theme = await import(pathToFileURL(path.join(REPO_ROOT, "packages/theme/dist/index.js")).href);
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = path.join(os.tmpdir(), "ui-studio-template-verify");
const base = process.argv[2] || "http://127.0.0.1:4330";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const SLUGS = [
  ["padel-club", "Padel Club", "padel-club"],
  ["morrow", "Morrow", "morrow"],
  ["hive", "Hive", "hive"],
  ["morph", "Morph", "morph"],
  ["relay", "Relay SaaS", "relay-saas"],
];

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

const readState = () =>
  page.evaluate(() => {
    const root = document.querySelector(".studio-workspace-main .min-h-screen");
    const chip = document.querySelector('.studio-workspace-main button[aria-label*="theme preset"]');
    const style = document.getElementById("ui-studio-theme");
    return {
      hasRoot: Boolean(root),
      chip: chip
        ? {
            label: chip.getAttribute("aria-label"),
            title: chip.getAttribute("title"),
            pressed: chip.getAttribute("aria-pressed"),
            text: (chip.textContent || "").trim(),
          }
        : null,
      chipCount: document.querySelectorAll('.studio-workspace-main button[aria-label*="theme preset"]').length,
      styleText: style ? style.textContent || "" : "",
      dark: document.documentElement.classList.contains("dark"),
    };
  });

const clickChip = () =>
  page.evaluate(() => {
    const chip = document.querySelector('.studio-workspace-main button[aria-label*="theme preset"]');
    if (!chip) return false;
    chip.click();
    return true;
  });

const norm = (s) => s.replace(/\s+/g, " ").trim();
const report = { checks: [], errors };
const check = (name, ok, detail) => {
  report.checks.push({ name, ok, detail });
  console.log((ok ? "PASS " : "FAIL ") + name + (detail ? " — " + detail : ""));
};

for (const [slug, title, presetId] of SLUGS) {
  await page.goto(base + "/#/templates/" + slug, { waitUntil: "networkidle2", timeout: 90000 });
  await page.waitForSelector(".studio-workspace-main .min-h-screen", { timeout: 45000 });
  await sleep(700);
  let st = await readState();
  check(`${slug}: chip rendered`, st.chipCount === 1 && st.chip?.text === title, JSON.stringify(st.chip));
  await clickChip();
  await sleep(700);
  st = await readState();
  const expected = theme.themeCss(theme.applyPreset(presetId));
  check(`${slug}: chip pressed`, st.chip?.pressed === "true", st.chip?.title);
  check(`${slug}: theme css matches preset`, norm(st.styleText) === norm(expected), `${st.styleText.length} vs ${expected.length}`);
}

check("no console errors", errors.length === 0, JSON.stringify(errors.slice(0, 5)));
report.passed = report.checks.every((c) => c.ok);
fs.writeFileSync(path.join(OUT, "report-preset-chip.json"), JSON.stringify(report, null, 2));
console.log(report.passed ? "ALL PASS" : "SOME FAILED");
await browser.close();
process.exit(report.passed ? 0 : 1);
