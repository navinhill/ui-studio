/**
 * Follows what the copied shadcn files import.
 *
 * The aliases mirror apps/studio/vite.config.ts, so this resolves imports the
 * same way the app does. Used to write the vendor manifest and to decide which
 * demos can mount.
 */
import fs from "node:fs"
import path from "node:path"

const EXTENSIONS = ["", ".ts", ".tsx", ".css", ".json", "/index.ts", "/index.tsx"]

/** Imports that only run inside shadcn's docs site (Next.js font/server code). */
export function isDocsOnly(specifier) {
  if (specifier === "next/image" || specifier === "next/link") return false
  return specifier.startsWith("next/") || specifier === "nuqs/server" || specifier === "server-only"
}

const packageName = (specifier) =>
  specifier.startsWith("@") ? specifier.split("/").slice(0, 2).join("/") : specifier.split("/")[0]

export function createVendorWalker({ vendor, app }) {
  const perFile = new Map()

  function mapSpecifier(specifier, fromFile) {
    const rel = (p) => path.join(vendor, p)
    if (specifier === "next/image") return path.join(app, "src/vendor/next-image.tsx")
    if (specifier === "next/link") return path.join(app, "src/vendor/next-link.tsx")
    if (specifier === "@/hooks/use-media-query") return path.join(app, "src/vendor/use-media-query.ts")
    if (specifier === "@/hooks/use-mobile") return path.join(app, "src/vendor/use-mobile.ts")
    if (specifier.startsWith("@/styles/") && /\/ui(-rtl)?\//.test(specifier)) {
      return rel("registry/bases/base/ui" + specifier.replace(/^@\/styles\/[^/]+\/ui(-rtl)?/, ""))
    }
    if (specifier.startsWith("@/registry/bases/base")) return rel("registry/bases/base" + specifier.slice("@/registry/bases/base".length))
    if (specifier.startsWith("@/registry/new-york-v4")) return rel("registry/new-york-v4" + specifier.slice("@/registry/new-york-v4".length))
    if (specifier.startsWith("@/registry/styles")) return rel("registry/styles" + specifier.slice("@/registry/styles".length))
    if (specifier === "@/registry/fonts") return rel("registry/fonts.ts")
    if (specifier.startsWith("@/registry/")) return rel("registry/" + specifier.slice("@/registry/".length))
    if (/^@\/app\/\((create|\(app\)\/create)\)\/components\/icon-placeholder$/.test(specifier)) {
      return path.join(app, "src/vendor/icon-placeholder.tsx")
    }
    if (specifier.startsWith("@/components/ui/")) return rel("registry/bases/base/ui/" + specifier.slice("@/components/ui/".length))
    if (specifier === "@/lib/utils") return rel("registry/new-york-v4/lib/utils.ts")
    if (specifier.startsWith(".")) return path.resolve(path.dirname(fromFile), specifier)
    return null
  }

  function resolveFile(specifier, fromFile) {
    const base = mapSpecifier(specifier, fromFile)
    if (!base) return null
    for (const ext of EXTENSIONS) {
      const candidate = base + ext
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate
    }
    return null
  }

  function importsOf(file) {
    const source = fs.readFileSync(file, "utf8")
    const found = new Set()
    for (const match of source.matchAll(/^[ \t]*(?:import|export)\b[^;]*?\bfrom\s*["']([^"']+)["']/gm)) found.add(match[1])
    for (const match of source.matchAll(/^[ \t]*import\s*["']([^"']+)["']/gm)) found.add(match[1])
    for (const match of source.matchAll(/\bimport\s*\(\s*["']([^"']+)["']\s*\)/g)) found.add(match[1])
    return [...found]
  }

  function info(file) {
    if (perFile.has(file)) return perFile.get(file)
    const imports = []
    if (fs.existsSync(file)) {
      for (const specifier of importsOf(file)) {
        if (specifier === "next/image" || specifier === "next/link" || specifier.startsWith(".") || specifier.startsWith("@/")) {
          const target = resolveFile(specifier, file)
          imports.push(target ? { file: target } : { unresolved: specifier + " (in " + path.relative(vendor, file) + ")" })
        } else if (!/^react(-dom)?(\/|$)/.test(specifier)) {
          imports.push(isDocsOnly(specifier) ? { docsOnly: specifier } : { npm: packageName(specifier) })
        }
      }
    }
    const result = { imports }
    perFile.set(file, result)
    return result
  }

  /** Walks the import chain starting at the given files. */
  return function collect(files) {
    const npm = new Map()
    const unresolved = new Map()
    const docsOnly = new Map()
    const seen = new Set()
    const queue = [...files]
    while (queue.length) {
      const file = queue.pop()
      if (seen.has(file)) continue
      seen.add(file)
      for (const entry of info(file).imports) {
        if (entry.file) queue.push(entry.file)
        else if (entry.npm) npm.set(entry.npm, (npm.get(entry.npm) || 0) + 1)
        else if (entry.unresolved) unresolved.set(entry.unresolved, 1)
        else if (entry.docsOnly) docsOnly.set(entry.docsOnly, 1)
      }
    }
    return { files: seen.size, npm, unresolved, docsOnly }
  }
}
