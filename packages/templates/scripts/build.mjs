import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const pkgDir = path.resolve(import.meta.dirname, "..")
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

console.log("Built @navin_hill/ui-studio-templates -> dist/ (ESM + .d.ts)")
