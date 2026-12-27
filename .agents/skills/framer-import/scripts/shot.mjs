#!/usr/bin/env node
// shot.mjs — screenshot helper (puppeteer-core + local Chrome).
// usage: node shot.mjs <url|filePath> <outPng> <width> <height> [full|view] [waitMs] [scrollY]
import puppeteer from "puppeteer-core";
import path from "node:path";
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const [, , target, out, w, h, mode = "full", waitMs = "1200", scrollY = "0"] = process.argv;
if (!target || !out) { console.error("usage: node shot.mjs <url|file> <out.png> <width> <height> [full|view] [waitMs] [scrollY]"); process.exit(1); }
const url = /^https?:|^file:/.test(target) ? target : pathToFileURL(path.resolve(target)).href;
const CHROME = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(p => fs.existsSync(p));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu", "--allow-file-access-from-files", "--hide-scrollbars"] });
const page = await browser.newPage();
const logs = [];
const aborted = new Set();
page.on("console", m => { if (["error", "warning"].includes(m.type())) { const t = m.text(); if (/net::ERR_FAILED|net::ERR_ABORTED/.test(t)) return; logs.push(m.type() + ": " + t.slice(0, 200)); } });
page.on("pageerror", e => logs.push("pageerror: " + String(e).slice(0, 200)));
await page.setViewport({ width: Number(w), height: Number(h), deviceScaleFactor: 1 });
// fonts: don't let slow external font requests block the screenshot
await page.setRequestInterception(true);
page.on("request", req => {
  if (/fonts\.gstatic\.com|fonts\.googleapis\.com/.test(req.url())) req.abort().catch(() => {});
  else req.continue().catch(() => {});
});
try { await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 }); } catch (e) { logs.push("goto: " + String(e).slice(0, 120)); }
await new Promise(r => setTimeout(r, Number(waitMs)));
const sy = Number(scrollY) || 0;
if (sy > 0) { await page.evaluate(y => window.scrollTo(0, y), sy); await new Promise(r => setTimeout(r, 1200)); }
const metrics = await page.evaluate(() => ({ iw: innerWidth, ih: innerHeight, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, visibleBp: [...document.querySelectorAll(".bp")].filter(e => getComputedStyle(e).display !== "none").map(e => e.getAttribute("data-breakpoint")) }));
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
if (mode === "view") await page.screenshot({ path: path.resolve(out), type: "png", clip: { x: 0, y: 0, width: Number(w), height: Math.min(Number(h), metrics.sh) } });
else await page.screenshot({ path: path.resolve(out), type: "png", fullPage: true });
await browser.close();
console.log(JSON.stringify({ out: path.basename(out), ...metrics, logs: logs.slice(0, 8) }));