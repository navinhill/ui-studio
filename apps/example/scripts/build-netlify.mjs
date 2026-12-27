import fs from "node:fs";
import path from "node:path";
import { buildStatic, bundleServer, copyStatic, repoRoot, root } from "./lib/example-build.mjs";

// Produces the Netlify deploy directories for the example app:
//  - dist-netlify/publish: the HTTP-wired SPA (dist-http) + _redirects SPA fallback
//  - dist-netlify/functions/api.mjs: server/netlify.ts bundled with esbuild (Web-standard handler;
//    config.path routes app routes to it before the static fallback)
const outDir = path.join(root, "dist-netlify");
const publishDir = path.join(outDir, "publish");
const functionsDir = path.join(outDir, "functions");
buildStatic();

fs.rmSync(outDir, { recursive: true, force: true });
copyStatic(publishDir);
fs.writeFileSync(path.join(publishDir, "_redirects"), "/* /index.html 200\n");
await bundleServer({
  entry: "netlify.ts",
  outfile: path.join(functionsDir, "api.mjs"),
  format: "esm",
  platform: "node",
  target: "node22",
  conditions: ["node", "import", "default"],
});
console.log("Netlify deploy directories written to", path.relative(repoRoot, outDir));
