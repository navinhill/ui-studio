import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

// Produces a Vercel Build Output (.vercel/output) for the example app:
//  - static: the HTTP-wired SPA (dist-http)
//  - functions/api.func: server/vercel.ts bundled with esbuild (workspace packages are TS source,
//    so they must be inlined; Vercel's own function builder would leave them external)
//  - config.json: API/OAuth/discovery/MCP/sitemap/robots routes -> function, filesystem, SPA fallback
const root = path.resolve(import.meta.dirname, "..");
const repoRoot = path.resolve(root, "..", "..");
const outDir = path.join(root, ".vercel", "output");
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";

function run(args) {
  execSync([pnpm, ...args.map((arg) => JSON.stringify(arg))].join(" "), { cwd: repoRoot, stdio: "inherit" });
}

// 1. Generated theme CSS (tokens.css / default.css) + HTTP-wired SPA
run(["--filter", "@navin_hill/ui-studio-theme", "build"]);
run(["--filter", "@navin_hill/example", "build:http"]);

// 2. Function bundle
fs.rmSync(outDir, { recursive: true, force: true });
const fnDir = path.join(outDir, "functions", "api.func");
fs.mkdirSync(fnDir, { recursive: true });
const result = await build({
  entryPoints: [path.join(root, "server", "vercel.ts")],
  outfile: path.join(fnDir, "index.js"),
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node22",
  jsx: "automatic",
  mainFields: ["module", "main"],
  conditions: ["node", "import", "default"],
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  logLevel: "warning",
  metafile: true,
});
const bytes = fs.statSync(path.join(fnDir, "index.js")).size;
console.log("bundled api.func/index.js:", (bytes / 1024 / 1024).toFixed(2), "MB,", Object.keys(result.metafile.inputs).length, "inputs");

// The bundle is CommonJS; the function directory has no package.json of its own, so mark it explicitly.
fs.writeFileSync(path.join(fnDir, "package.json"), JSON.stringify({ type: "commonjs" }, null, 2));
fs.writeFileSync(
  path.join(fnDir, ".vc-config.json"),
  JSON.stringify({ runtime: "nodejs22.x", handler: "index.js", launcherType: "Nodejs", shouldAddHelpers: true, supportsResponseStreaming: true }, null, 2),
);

// 3. Static files + routing
fs.cpSync(path.join(root, "dist-http"), path.join(outDir, "static"), { recursive: true });
fs.writeFileSync(
  path.join(outDir, "config.json"),
  JSON.stringify(
    {
      version: 3,
      routes: [
        { src: "/(?:api|oauth|mcp|sitemap\\.xml|robots\\.txt|\\.well-known)(?:/.*)?$", dest: "/api" },
        { handle: "filesystem" },
        { src: "/(.*)", dest: "/index.html" },
      ],
    },
    null,
    2,
  ),
);
console.log("Vercel Build Output written to", path.relative(repoRoot, outDir));
