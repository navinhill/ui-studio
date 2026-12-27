import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const pkgDir = path.resolve(import.meta.dirname, "..")
const repoRoot = path.resolve(pkgDir, "../..")
const distDir = path.join(pkgDir, "dist")
fs.rmSync(distDir, { recursive: true, force: true })

const tscCandidates = [
  path.join(pkgDir, "node_modules/typescript/bin/tsc"),
  path.resolve(pkgDir, "../../node_modules/typescript/bin/tsc"),
]
const tscBin = tscCandidates.find((p) => fs.existsSync(p))
if (!tscBin) throw new Error("Unable to locate TypeScript compiler binary.")

execFileSync(process.execPath, [tscBin, "-p", path.join(pkgDir, "tsconfig.build.json")], {
  cwd: pkgDir,
  stdio: "inherit",
})

// Bundle the Open-Code Registry summary index for standalone npm/npx consumers.
const registryIndex = path.join(repoRoot, "apps/studio/public/r/index.json")
if (fs.existsSync(registryIndex)) {
  fs.copyFileSync(registryIndex, path.join(distDir, "registry-index.json"))
}

// Ensure cli.js has executable shebang and permissions.
const cliJs = path.join(distDir, "cli.js")
if (fs.existsSync(cliJs)) {
  const raw = fs.readFileSync(cliJs, "utf8")
  if (!raw.startsWith("#!/usr/bin/env node")) {
    fs.writeFileSync(cliJs, "#!/usr/bin/env node\n" + raw, "utf8")
  }
  try {
    fs.chmodSync(cliJs, 0o755)
  } catch {
    // ignore chmod on Windows
  }
}

console.log("Built @navin_hill/ui-studio-mcp -> dist/ (ESM + .d.ts + cli.js + registry-index.json)")
