#!/usr/bin/env node
// build-code.mjs — bundle a project's Framer code files (TSX) with React + a "framer" shim and hydrate
// [data-code-component] placeholders in the rebuilt site. usage: node build-code.mjs <archiveProjectDir> <outProjectDir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import esbuild from "esbuild";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

const HERE = path.dirname(fileURLToPath(import.meta.url));
const [, , archiveDir, outDir] = process.argv;
if (!archiveDir || !outDir) { console.error("usage: node build-code.mjs <archiveProjectDir> <outProjectDir>"); process.exit(1); }
const arch = path.resolve(archiveDir), out = path.resolve(outDir);
const siteDir = path.join(out, "site"), srcDir = path.join(out, "source");
const buildDir = path.join(HERE, ".build");

const tree = JSON.parse(fs.readFileSync(path.join(arch, "tree.serialized.json"), "utf8"));
const comps = JSON.parse(fs.readFileSync(path.join(arch, "components.json"), "utf8"));
const codeIndex = JSON.parse(fs.readFileSync(path.join(arch, "code-index.json"), "utf8"));

// code file nodes (id -> basename)
const codeNodes = [];
{ const st = [tree]; while (st.length) { const n = st.pop(); if (n.type === "CodeFileNode") codeNodes.push({ fileId: String(n.id).replace(/^codeFile\//, ""), name: n.name }); for (const c of n.children ?? []) st.push(c); } }

// copy sources
const files = [];
for (const f of codeIndex.files) {
  if (f.error) continue;
  const src = path.join(arch, "code", f.path), dst = path.join(srcDir, "code", f.path);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  files.push({ path: f.path, abs: dst, exports: f.exports ?? [] });
}
fs.copyFileSync(path.join(arch, "code-index.json"), path.join(srcDir, "code-index.json"));
if (fs.existsSync(path.join(arch, "context.json"))) fs.copyFileSync(path.join(arch, "context.json"), path.join(srcDir, "context.json"));

// map fileId -> file path (match CodeFileNode basename to code-index path)
function findFile(fileId, name) {
  const byName = files.find(f => path.basename(f.path) === name);
  if (byName) return byName;
  const ends = files.find(f => f.path.endsWith("/" + name));
  if (ends) return ends;
  return files.find(f => f.path.includes(fileId)) || null;
}
const registry = {}; // exportId -> [fileIndex, exportName]
const projectCode = comps?.project?.code ?? {};
for (const f of files) {
  const node = codeNodes.find(n => findFile(n.fileId, n.name)?.path === f.path);
  const fileId = node?.fileId;
  const exportsList = (f.exports && f.exports.length ? f.exports : (projectCode[f.path] ?? []));
  let any = false;
  for (const e of exportsList) {
    if (!e || !e.id) continue;
    const [prefix, exportName] = String(e.id).split(":");
    registry[e.id] = [files.indexOf(f), exportName || "default"]; any = true;
  }
  if (fileId && (exportsList.length === 0 || !any)) registry["codeFile/" + fileId + ":default"] = [files.indexOf(f), "default"];
  if (fileId && exportsList.length && !registry["codeFile/" + fileId + ":default"]) registry["codeFile/" + fileId + ":default"] = [files.indexOf(f), "default"];
  // Safety net: the archive's export detection is incomplete for some files (e.g. Hive/Legal.tsx has []),
  // so also scan the TSX source for exported names and register them under the CodeFileNode id.
  if (fileId) {
    const srcText = fs.readFileSync(f.abs, "utf8");
    const names = new Set();
    for (const m of srcText.matchAll(/^export\s+(?!default\b)(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/gm)) names.add(m[1]);
    for (const m of srcText.matchAll(/^export\s*\{([^}]+)\}/gm)) for (const part of m[1].split(",")) { const seg = part.trim().split(/\s+as\s+/); const n = (seg[1] || seg[0]).trim(); if (n && n !== "default") names.add(n); }
    for (const n of names) { const key = "codeFile/" + fileId + ":" + n; if (!registry[key]) registry[key] = [files.indexOf(f), n]; }
  }
}
// also cover any CodeFileNode not mapped through exports
for (const n of codeNodes) {
  const f = findFile(n.fileId, n.name); if (!f) continue;
  const key = "codeFile/" + n.fileId + ":default";
  if (!registry[key]) registry[key] = [files.indexOf(f), "default"];
}

fs.mkdirSync(buildDir, { recursive: true });
const entryPath = path.join(buildDir, "entry-" + path.basename(out) + ".mjs");
const lines = [];
lines.push('import * as React from "react";');
lines.push('import { createRoot } from "react-dom/client";');
for (let i = 0; i < files.length; i++) { let rel = path.relative(buildDir, files[i].abs).split(path.sep).join('/'); if (!rel.startsWith('.')) rel = './' + rel; lines.push('import * as m' + i + ' from ' + JSON.stringify(rel) + ';'); }
lines.push("const registry = {};");
for (const [id, [idx, exp]] of Object.entries(registry)) lines.push("registry[" + JSON.stringify(id) + "] = m" + idx + (exp === "default" ? ".default" : "[" + JSON.stringify(exp) + "] ?? m" + idx + ".default") + ";");
lines.push("window.__FRAMER_CODE_REGISTRY__ = registry;");
lines.push(`
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error("[framer-code] " + this.props.name + ": " + (error && error.message ? error.message : error)); }
  render() {
    if (this.state.error) {
      return React.createElement("div", { className: "cc-fallback cc-error" }, React.createElement("b", null, this.props.name), React.createElement("span", null, String(this.state.error && this.state.error.message || this.state.error).slice(0, 160)));
    }
    return this.props.children;
  }
}
function mount(el) {
  const key = el.getAttribute("data-code-component");
  const comp = registry[key];
  if (!comp) return;
  let props = {};
  try { props = JSON.parse(el.getAttribute("data-code-props") || "{}"); } catch (e) {}
  const name = (el.getAttribute("data-component-name") || el.getAttribute("data-framer-name") || key).trim() || key;
  el.innerHTML = "";
  el.classList.add("cc-live");
  try { createRoot(el).render(React.createElement(ErrorBoundary, { name }, React.createElement(comp, props))); }
  catch (e) { el.classList.remove("cc-live"); console.error("[framer-code] mount " + name + ": " + e); }
}
function boot() { document.querySelectorAll("[data-code-component]").forEach(mount); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
`);
fs.writeFileSync(entryPath, lines.join("\n"), "utf8");

// Map known esm.sh CDN imports used by Framer code files to locally installed npm packages (offline-safe bundles).
const CDN_MAP = [
  [/^https:\/\/esm\.sh\/lenis@[^/]+$/, "lenis"],
  [/^https:\/\/esm\.sh\/matter-js@[^/]+$/, "matter-js"],
];
const externalHttp = { name: "external-http", setup(b) {
  b.onResolve({ filter: /^https?:\/\// }, a => {
    for (const [re, pkg] of CDN_MAP) if (re.test(a.path)) { try { return { path: require.resolve(pkg, { paths: [path.join(HERE, "node_modules")] }) }; } catch (e) { return { path: a.path, external: true }; } }
    return { path: a.path, external: true };
  });
} };
try {
  const res = await esbuild.build({
    entryPoints: [entryPath], bundle: true, format: "iife", platform: "browser", target: ["es2020"], jsx: "automatic",
    outfile: path.join(siteDir, "code-bundle.js"), minify: false, sourcemap: false, logLevel: "silent",
    alias: { framer: path.join(HERE, "framer-shim.mjs") }, nodePaths: [path.join(HERE, "node_modules")],
    loader: { ".tsx": "tsx", ".ts": "ts", ".js": "jsx" }, define: { "process.env.NODE_ENV": '"production"' }, plugins: [externalHttp],
  });
  const bytes = fs.existsSync(path.join(siteDir, "code-bundle.js")) ? fs.statSync(path.join(siteDir, "code-bundle.js")).size : 0;
  console.log(JSON.stringify({ ok: true, files: files.length, registry: Object.keys(registry).length, bundleBytes: bytes, warnings: (res.warnings || []).slice(0, 5).map(w => w.text.slice(0, 160)) }));
  fs.writeFileSync(path.join(out, "code-bundle-report.json"), JSON.stringify({ builtAt: new Date().toISOString(), files: files.map(f => f.path), registry: Object.keys(registry), bundleBytes: bytes, warnings: res.warnings.map(w => w.text) }, null, 2));
} catch (e) {
  console.log(JSON.stringify({ ok: false, error: (e.errors || []).slice(0, 8).map(x => ({ text: x.text, loc: x.location })), message: String(e.message).slice(0, 400) }));
  process.exit(2);
}