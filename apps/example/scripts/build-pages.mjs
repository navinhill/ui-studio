import fs from "node:fs";
import path from "node:path";
import { buildStatic, copyStatic, repoRoot, root, run } from "./lib/example-build.mjs";

// Produces a Cloudflare Pages deploy directory (dist-pages) for the example app:
//  - static: the HTTP-wired SPA (dist-http)
//  - _worker.js: the Workers bundle emitted by wrangler's own bundler (server/worker.ts with
//    nodejs_compat); in advanced mode Pages forwards every request to it, and the Worker delegates
//    non-app paths to the ASSETS binding
//  - _routes.json: only app routes invoke the Worker; static assets are served by Pages directly
const outDir = path.join(root, "dist-pages");
const dryDir = path.join(root, ".wrangler-dry");
buildStatic();
run(["--filter", "@navin_hill/example", "worker:dry-run"]);

fs.rmSync(outDir, { recursive: true, force: true });
copyStatic(outDir);
fs.copyFileSync(path.join(dryDir, "worker.js"), path.join(outDir, "_worker.js"));
fs.writeFileSync(
  path.join(outDir, "_routes.json"),
  JSON.stringify(
    {
      version: 1,
      include: [
        "/api",
        "/api/*",
        "/oauth",
        "/oauth/*",
        "/.well-known",
        "/.well-known/*",
        "/mcp",
        "/mcp/*",
        "/sitemap.xml",
        "/robots.txt",
      ],
      exclude: [],
    },
    null,
    2,
  ) + "\n",
);
console.log("Cloudflare Pages output written to", path.relative(repoRoot, outDir));
