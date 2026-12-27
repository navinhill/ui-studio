import fs from "node:fs";
import path from "node:path";
import { buildStatic, bundleServer, copyStatic, repoRoot, root } from "./lib/example-build.mjs";

// Produces a Vercel Build Output (.vercel/output) for the example app:
//  - static: the HTTP-wired SPA (dist-http)
//  - functions/api.func: server/vercel.ts bundled with esbuild (workspace packages are TS source,
//    so they must be inlined; Vercel's own function builder would leave them external)
//  - config.json: API/OAuth/discovery/MCP/sitemap/robots routes -> function, filesystem, SPA fallback
const outDir = path.join(root, ".vercel", "output");
buildStatic();

fs.rmSync(outDir, { recursive: true, force: true });
const fnDir = path.join(outDir, "functions", "api.func");
await bundleServer({
  entry: "vercel.ts",
  outfile: path.join(fnDir, "index.js"),
  format: "cjs",
  platform: "node",
  target: "node22",
  conditions: ["node", "import", "default"],
});

// The bundle is CommonJS; the function directory has no package.json of its own, so mark it explicitly.
fs.writeFileSync(path.join(fnDir, "package.json"), JSON.stringify({ type: "commonjs" }, null, 2));
fs.writeFileSync(
  path.join(fnDir, ".vc-config.json"),
  JSON.stringify(
    {
      runtime: "nodejs22.x",
      handler: "index.js",
      launcherType: "Nodejs",
      shouldAddHelpers: true,
      supportsResponseStreaming: true,
    },
    null,
    2,
  ),
);

copyStatic(path.join(outDir, "static"));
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
