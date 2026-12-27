#!/usr/bin/env node
// verify-site.mjs — crawl every built page in a rebuilt site with headless Chrome and collect hydration/runtime metrics.
// usage: node verify-site.mjs <projectDir> [waitMs]
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [, , projectDir, waitMsArg = "1400"] = process.argv;
if (!projectDir) { console.error("usage: node verify-site.mjs <projectDir> [waitMs]"); process.exit(1); }
const out = path.resolve(projectDir), site = path.join(out, "site");
const waitMs = Number(waitMsArg);
const CHROME = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(p => fs.existsSync(p));

function listHtml(dir, base = "") {
  const res = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "assets" || e.name.startsWith("_")) continue;
    const rel = base ? base + "/" + e.name : e.name;
    if (e.isDirectory()) res.push(...listHtml(path.join(dir, e.name), rel));
    else if (e.name.endsWith(".html") && rel !== "index.html") res.push(rel);
  }
  return res.sort();
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu", "--allow-file-access-from-files", "--hide-scrollbars"] });
const files = ["index.html", ...listHtml(site)];
const pages = [];
for (const rel of files) {
  const page = await browser.newPage();
  const errs = [];
  await page.setRequestInterception(true);
  page.on("request", req => {
    const u = req.url();
    if (/fonts\.gstatic\.com|fonts\.googleapis\.com|i\.ytimg\.com|www\.youtube|google\.com\/maps/.test(u)) req.abort().catch(() => {});
    else req.continue().catch(() => {});
  });
  page.on("console", m => { if (m.type() === "error") { const t = m.text(); if (!/net::ERR_FAILED|net::ERR_ABORTED/.test(t)) errs.push(t.slice(0, 180)); } });
  page.on("pageerror", e => errs.push("pageerror: " + String(e).slice(0, 180)));
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  try { await page.goto(pathToFileURL(path.join(site, rel)).href, { waitUntil: "domcontentloaded", timeout: 30000 }); } catch (e) { errs.push("goto: " + String(e).slice(0, 100)); }
  await new Promise(r => setTimeout(r, waitMs));
  const m = await page.evaluate(() => {
    const cc = [...document.querySelectorAll("[data-code-component]")];
    const live = cc.filter(e => e.classList.contains("cc-live"));
    const err = cc.filter(e => e.querySelector(".cc-error"));
    const ext = [...document.querySelectorAll(".cc-ext")].filter(e => e.offsetParent !== null || e.getClientRects().length);
    const brokenImgs = [...document.querySelectorAll("img")].filter(i => { const r = i.getBoundingClientRect(); return r.width > 4 && r.height > 4 && i.complete && i.naturalWidth === 0 && !/^https?:/.test(i.getAttribute("src") || ""); }).length;
    const fallbacks = [...document.querySelectorAll(".cc-fallback")].filter(e => e.getClientRects().length > 0 && !e.closest(".cc-ext")).length;
    return { sh: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, nodes: document.querySelectorAll("[data-id]").length, cc: cc.length, live: live.length, ccErr: err.length, ccErrMsg: err.slice(0, 2).map(e => (e.querySelector(".cc-error")?.textContent || "").slice(0, 120)), fallbacks, ext: ext.length, brokenImgs };
  });
  pages.push({ file: rel, ...m, errors: errs.slice(0, 4) });
  await page.close();
  process.stdout.write(".");
}
await browser.close();
const totals = pages.reduce((a, p) => { a.nodes += p.nodes; a.cc += p.cc; a.live += p.live; a.ccErr += p.ccErr; a.fallbacks += p.fallbacks; a.brokenImgs += p.brokenImgs; a.pageErrors += p.errors.length; return a; }, { nodes: 0, cc: 0, live: 0, ccErr: 0, fallbacks: 0, brokenImgs: 0, pageErrors: 0 });
const report = { project: path.basename(out), verifiedAt: new Date().toISOString(), pages: pages.length, totals, details: pages };
fs.writeFileSync(path.join(out, "verify-report.json"), JSON.stringify(report, null, 1), "utf8");
console.log("\n" + JSON.stringify({ project: report.project, pages: report.pages, totals, badPages: pages.filter(p => p.errors.length || p.ccErr).map(p => p.file + " errs=" + p.errors.length + " ccErr=" + p.ccErr + " " + (p.ccErrMsg[0] || p.errors[0] || "").slice(0, 90)) }));