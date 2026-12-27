import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

export const root = path.resolve(import.meta.dirname, "..", "..");
export const repoRoot = path.resolve(root, "..", "..");
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";

export function run(args) {
  execSync([pnpm, ...args.map((arg) => JSON.stringify(arg))].join(" "), { cwd: repoRoot, stdio: "inherit" });
}

/** Generated theme CSS + the HTTP-wired SPA (dist-http), shared by every deployment target. */
export function buildStatic() {
  run(["--filter", "@navin_hill/ui-studio-theme", "build"]);
  run(["--filter", "@navin_hill/example", "build:http"]);
}

/** Copies the static SPA build into a deploy directory. */
export function copyStatic(dest) {
  fs.cpSync(path.join(root, "dist-http"), dest, { recursive: true });
}

/**
 * Bundles a server entry with esbuild. Workspace packages are TypeScript source, so every
 * deployment target's function/worker must inline them rather than leave them external.
 */
export async function bundleServer({
  entry,
  outfile,
  format,
  platform = "node",
  target = "node22",
  conditions,
  external,
}) {
  fs.mkdirSync(path.dirname(outfile), { recursive: true });
  const result = await build({
    entryPoints: [path.join(root, "server", entry)],
    outfile,
    bundle: true,
    platform,
    format,
    target,
    jsx: "automatic",
    mainFields: ["module", "main"],
    ...(conditions ? { conditions } : {}),
    ...(external ? { external } : {}),
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    logLevel: "warning",
    metafile: true,
  });
  const inputs = Object.keys(result.metafile.inputs).length;
  const bytes = fs.statSync(outfile).size;
  console.log(
    "bundled",
    path.relative(root, outfile) + ":",
    (bytes / 1024 / 1024).toFixed(2),
    "MB,",
    inputs,
    "inputs",
  );
  return { bytes, inputs };
}
