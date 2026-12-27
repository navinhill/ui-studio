#!/usr/bin/env node
// Lists every publishable workspace package in dependency order (dependencies first).
// Used by .github/workflows/release.yml. Output: one "<dir>\t<name>\t<version>" line per package.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

/** Publishable package roots: preserved ui/shell, studio engines, ascii, and the platform family. */
function candidateDirs() {
  const dirs = [
    "packages/ui",
    "packages/shell",
    "packages/theme",
    "packages/builder",
    "packages/motion",
    "packages/templates",
    "packages/ascii",
    "packages/mcp",
  ];
  for (const group of ["packages/foundation", "packages/adapters", "packages/features"]) {
    const abs = path.join(root, group);
    if (!existsSync(abs)) continue;
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      if (entry.isDirectory() && existsSync(path.join(abs, entry.name, "package.json"))) {
        dirs.push(group + "/" + entry.name);
      }
    }
  }
  return dirs;
}

function readPackages() {
  const packages = [];
  for (const dir of candidateDirs()) {
    const manifestPath = path.join(root, dir, "package.json");
    if (!existsSync(manifestPath)) continue;
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    if (!manifest.name || manifest.private === true) continue;
    const deps = new Set();
    for (const field of ["dependencies", "peerDependencies", "optionalDependencies"]) {
      for (const dep of Object.keys(manifest[field] ?? {})) deps.add(dep);
    }
    packages.push({ dir, name: manifest.name, version: manifest.version, deps });
  }
  return packages;
}

function sortPackages(packages) {
  const byName = new Map(packages.map((pkg) => [pkg.name, pkg]));
  const remaining = new Map(packages.map((pkg) => [pkg.name, new Set([...pkg.deps].filter((dep) => byName.has(dep) && dep !== pkg.name))]));
  const ordered = [];
  while (remaining.size > 0) {
    const ready = [...remaining.entries()]
      .filter(([, deps]) => deps.size === 0)
      .map(([name]) => name)
      .sort();
    if (ready.length === 0) {
      // Dependency cycle: emit the rest deterministically rather than stalling the release.
      for (const name of [...remaining.keys()].sort()) ordered.push(byName.get(name));
      break;
    }
    const name = ready[0];
    ordered.push(byName.get(name));
    remaining.delete(name);
    for (const deps of remaining.values()) deps.delete(name);
  }
  return ordered;
}

export function publishablePackages() {
  return sortPackages(readPackages());
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(publishablePackages(), null, 2));
  } else {
    for (const pkg of publishablePackages()) console.log([pkg.dir, pkg.name, pkg.version].join("\t"));
  }
}
