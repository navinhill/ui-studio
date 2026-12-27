#!/usr/bin/env node
/**
 * motion-audit.mjs — scan Framer archive projects (tree.serialized.json) and report the motion vocabulary
 * actually used across the corpus: appear effects (triggers, axis deltas, transitions), text effects, hover/tap
 * effects, tickers, loops, and code components. Outputs JSON + a markdown summary.
 *
 * usage: node motion-audit.mjs <archiveRoot> [--out report.json] [--md report.md] [--only "Padel Club,Morph"]
 */
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const archiveRoot = args.find((a) => !a.startsWith("--"));
if (!archiveRoot) { console.error("usage: node motion-audit.mjs <archiveRoot> [--out file.json] [--md file.md] [--only a,b]"); process.exit(1); }
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const only = opt("--only")?.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

const studio = path.resolve(archiveRoot);
const projects = fs.readdirSync(studio, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith("_") && !e.name.startsWith("."));

const AXES = ["opacity", "x", "y", "scale", "rotate", "rotateX", "rotateY", "skewX", "skewY", "blur"];
const num = (v) => (typeof v === "number" ? v : parseFloat(String(v)) || 0);

function axisDeltas(effect) {
  const out = {};
  for (const k of AXES) {
    const v = effect[k];
    if (v === undefined) continue;
    const def = k === "opacity" || k === "scale" ? 1 : 0;
    if (num(v) !== def) out[k] = num(v);
  }
  return out;
}

function transitionSig(t) {
  if (!t) return "none";
  if (t.type === false) return "instant";
  if (t.type === "spring") {
    const dur = t.duration ? t.duration : "";
    const bounce = t.bounce !== undefined ? ",bounce=" + t.bounce : "";
    const stiff = t.stiffness !== undefined ? ",stiffness=" + t.stiffness + ",damping=" + t.damping : "";
    return "spring:" + dur + bounce + stiff;
  }
  if (t.type === "tween") {
    const ease = Array.isArray(t.ease) ? "[" + t.ease.join(",") + "]" : t.ease || "";
    return "tween:" + (t.duration || "") + " " + ease;
  }
  return String(t.type);
}

const diff = (a, b) => (a === b ? undefined : b);

function classifyAppear(sig) {
  // sig: { trigger, axes, transition }
  const ax = sig.axes;
  const keys = Object.keys(ax);
  const has = (k) => keys.includes(k);
  if (sig.trigger === "onMount") { if (has("opacity") && has("y")) return "entrance-rise"; if (has("opacity") && has("scale")) return "entrance-scale"; if (has("opacity")) return "entrance-fade"; return "entrance-transform"; }
  if (has("opacity") && has("y") && ax.y > 0 && !has("x")) return "reveal-up";
  if (has("opacity") && has("y") && ax.y < 0 && !has("x")) return "reveal-down";
  if (has("x") && !has("y")) return "reveal-side";
  if (has("scale")) return "reveal-scale";
  if (has("opacity") && !has("x") && !has("y")) return "reveal-fade";
  return "reveal-transform";
}

const report = { generatedAt: new Date().toISOString(), archiveRoot: studio, projects: [], aggregate: {} };
const agg = {
  appear: new Map(), appearClass: new Map(), textEffect: new Map(), hover: new Map(), tap: new Map(), ticker: new Map(), loop: new Map(), transition: new Map(), codeComponents: new Map(), keys: {},
};
const bump = (map, key, n = 1) => map.set(key, (map.get(key) || 0) + n);
const obump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };

for (const e of projects) {
  const dir = path.join(studio, e.name);
  const treePath = path.join(dir, "tree.serialized.json");
  if (!fs.existsSync(treePath)) continue;
  if (only && !only.some((k) => e.name.toLowerCase().includes(k))) continue;
  let tree; try { tree = JSON.parse(fs.readFileSync(treePath, "utf8")); } catch { continue; }
  const proj = { dir: e.name, title: e.name.replace(/ \([^)]*\) \[[^\]]+\]$/, ""), counts: {}, appear: {}, appearClass: {}, textEffect: {}, hover: {}, ticker: {}, loop: {}, transitions: {}, hoverSamples: {}, textSamples: {}, codeComponents: {} };
  const codeIndexPath = path.join(dir, "code", "code-index.json");
  const stack = [tree];
  while (stack.length) {
    const n = stack.pop();
    for (const k of ["appearEffect", "textEffect", "hoverEffect", "tapEffect", "tickerEffect", "loopEffect", "flowEffect", "scrollEffect", "parallax"]) if (n[k] !== undefined) agg.keys[k] = (agg.keys[k] || 0) + 1;
    if (n.appearEffect) {
      const a = n.appearEffect; const e = a.enter || {};
      const sig = { trigger: a.trigger || "?", axes: axisDeltas(e), transition: transitionSig(e.transition) };
      const key = sig.trigger + " | " + Object.entries(sig.axes).map(([k, v]) => k + (v > 0 && ["y", "x"].includes(k) ? "+" : "") + v).join(" ") + " | " + sig.transition;
      const cls = classifyAppear(sig);
      bump(agg.appear, key); bump(agg.appearClass, cls); obump(proj.appear, key); obump(proj.appearClass, cls);
    }
    if (n.textEffect) {
      const t = n.textEffect; const st = t.style || {};
      const key = "trigger=" + (t.trigger || "?") + " token=" + (t.tokenization || "?") + " delay=" + (t.delay || "0s") + " " + Object.entries(axisDeltas(st)).map(([k, v]) => k + ":" + v).join(" ") + " | " + transitionSig(st.transition);
      bump(agg.textEffect, key); obump(proj.textEffect, key); if (!proj.textSamples[key]) proj.textSamples[key] = (n.name || n.type || "");
    }
    if (n.hoverEffect) {
      const h = n.hoverEffect; const key = Object.entries(axisDeltas(h)).map(([k, v]) => k + ":" + v).join(" ") + " | " + transitionSig(h.transition);
      bump(agg.hover, key); obump(proj.hover, key); if (!proj.hoverSamples[key]) proj.hoverSamples[key] = n.name || n.type || "";
    }
    if (n.tapEffect) { const t = n.tapEffect; const key = Object.entries(axisDeltas(t)).map(([k, v]) => k + ":" + v).join(" ") + " | " + transitionSig(t.transition); bump(agg.tap, key); }
    if (n.tickerEffect) { bump(agg.ticker, "ticker velocity=" + n.tickerEffect.velocity + " dir=" + (n.tickerEffect.directionModifier || "normal")); obump(proj.ticker, "velocity=" + n.tickerEffect.velocity + " dir=" + (n.tickerEffect.directionModifier || "normal")); }
    if (n.loopEffect) { const l = n.loopEffect; const key = Object.entries(axisDeltas(l)).map(([k, v]) => k + ":" + v).join(" ") + " | " + (l.repeatType || "loop") + " | " + transitionSig(l.transition); bump(agg.loop, key); obump(proj.loop, key); }
    if (n.transition) bump(agg.transition, transitionSig(n.transition));
    if (n.type === "ComponentInstanceNode" && String(n.component || "").startsWith("codeFile/")) {
      const key = (n.$componentDisplayName || n.name || n.component || "?").trim(); bump(agg.codeComponents, key); obump(proj.codeComponents, key);
    }
    const ch = n.children; if (Array.isArray(ch)) for (const c of ch) stack.push(c);
  }
  report.projects.push({ dir: proj.dir, title: proj.title, appearNodes: Object.values(proj.appear).reduce((a, b) => a + b, 0), appearClass: proj.appearClass, topAppear: Object.entries(proj.appear).sort((a, b) => b[1] - a[1]).slice(0, 8), topHover: Object.entries(proj.hover).sort((a, b) => b[1] - a[1]).slice(0, 6), hoverSamples: proj.hoverSamples, textEffect: proj.textEffect, ticker: proj.ticker, loop: proj.loop, codeComponents: proj.codeComponents });
}

const top = (map, n = 40) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([key, count]) => ({ key, count }));
report.aggregate = {
  projects: report.projects.length,
  keys: agg.keys,
  appearClasses: top(agg.appearClass, 20),
  appearTop: top(agg.appear, 40),
  transitions: top(agg.transition, 15),
  textEffects: top(agg.textEffect, 20),
  hover: top(agg.hover, 25),
  tickers: top(agg.ticker, 12),
  loops: top(agg.loop, 15),
  codeComponents: top(agg.codeComponents, 80),
};

const outFile = opt("--out");
if (outFile) fs.writeFileSync(outFile, JSON.stringify(report, null, 1), "utf8");
const mdFile = opt("--md");
if (mdFile) {
  const L = [];
  L.push("# Framer motion audit", "", `Generated ${report.generatedAt} from ${report.projects.length} projects in \`${studio}\`.`, "");
  L.push("## Appear-effect classes", "", "| Class | Nodes |", "|---|---|");
  for (const r of report.aggregate.appearClasses) L.push(`| ${r.key} | ${r.count} |`);
  L.push("", "## Top appear signatures (trigger / enter deltas / transition)", "", "| Signature | Nodes |", "|---|---|");
  for (const r of report.aggregate.appearTop) L.push(`| \`${r.key.replace(/\|/g, "\\|")}\` | ${r.count} |`);
  L.push("", "## Top hover effects", "", "| Signature | Nodes |", "|---|---|");
  for (const r of report.aggregate.hover) L.push(`| \`${r.key.replace(/\|/g, "\\|")}\` | ${r.count} |`);
  L.push("", "## Text effects", "", "| Signature | Nodes |", "|---|---|");
  for (const r of report.aggregate.textEffects) L.push(`| \`${r.key.replace(/\|/g, "\\|")}\` | ${r.count} |`);
  L.push("", "## Tickers", "", "| Signature | Nodes |", "|---|---|");
  for (const r of report.aggregate.tickers) L.push(`| ${r.key} | ${r.count} |`);
  L.push("", "## Loops", "", "| Signature | Nodes |", "|---|---|");
  for (const r of report.aggregate.loops) L.push(`| \`${r.key.replace(/\|/g, "\\|")}\` | ${r.count} |`);
  L.push("", "## Transition signatures (variant transitions)", "", "| Signature | Nodes |", "|---|---|");
  for (const r of report.aggregate.transitions) L.push(`| \`${r.key}\` | ${r.count} |`);
  L.push("", "## Code components (by display name)", "", "| Component | Instances |", "|---|---|");
  for (const r of report.aggregate.codeComponents) L.push(`| ${r.key} | ${r.count} |`);
  L.push("", "## Per project (appear classes)", "", "| Project | Appear nodes | Classes | Top signature |", "|---|---|---|---|");
  for (const p of report.projects) L.push(`| ${p.title} | ${p.appearNodes} | ${Object.entries(p.appearClass).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + " " + v).join(", ")} | \`${(p.topAppear[0]?.key || "").replace(/\|/g, "\\|")}\` |`);
  fs.writeFileSync(mdFile, L.join("\n") + "\n", "utf8");
}
console.log(JSON.stringify({ projects: report.projects.length, keys: agg.keys, appearClasses: report.aggregate.appearClasses.slice(0, 8), topAppear: report.aggregate.appearTop.slice(0, 6), topHover: report.aggregate.hover.slice(0, 5), textTop: report.aggregate.textEffects.slice(0, 4) }, null, 1));