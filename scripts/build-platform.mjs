#!/usr/bin/env node
// Builds every platform package (TypeScript source -> dist ESM + .d.ts).
// Workspace dev/test/typecheck resolve package sources directly; published tarballs resolve dist
// (see publishConfig in each package.json, applied by pnpm publish/pack).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

import { publishablePackages } from "./release-packages.mjs";

const root = path.resolve(import.meta.dirname, "..");
const tsc = path.join(root, "node_modules", ".bin", process.platform === "win32" ? "tsc.cmd" : "tsc");
let failed = 0;
let built = 0;

for (const pkg of publishablePackages()) {
  if (pkg.dir === "packages/ui" || pkg.dir === "packages/shell") continue;
  const dir = path.join(root, pkg.dir);
  const customBuild = path.join(dir, "scripts", "build.mjs");
  let result;
  if (existsSync(customBuild)) {
    result = spawnSync(process.execPath, [customBuild], {
      cwd: dir,
      stdio: "inherit",
    });
  } else if (existsSync(path.join(dir, "tsconfig.build.json"))) {
    result = spawnSync(tsc, ["-p", "tsconfig.build.json"], {
      cwd: dir,
      stdio: "inherit",
      shell: process.platform === "win32",
    });
  } else {
    continue;
  }
  if (result.status !== 0) {
    failed++;
    console.error("build failed: " + pkg.name);
  } else {
    built++;
  }
}

console.log("platform build: " + built + " packages built, " + failed + " failed");
process.exit(failed > 0 ? 1 : 0);
