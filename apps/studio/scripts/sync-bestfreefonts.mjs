import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const studioRoot = path.resolve(__dirname, "..")
const repoRoot = path.resolve(studioRoot, "../..")
const outFontsDir = path.join(studioRoot, "public", "fonts")
const outManifest = path.join(repoRoot, "packages", "theme", "src", "self-hosted-fonts.json")

const CONCURRENCY = 10
const TARGET_WEIGHTS = new Set([400, 500, 600, 700])

function mapCategory(rawCategory) {
  const lower = String(rawCategory || "").toLowerCase()
  if (lower.includes("mono")) return "mono"
  if (lower.includes("script") || lower.includes("hand")) return "script"
  if (lower.includes("display")) return "display"
  if (lower.includes("serif") && !lower.includes("sans")) return "serif"
  return "sans"
}

function parseFontPage(slug, html) {
  // Unescape RSC JSON payload strings for clean regex extraction
  const unescaped = html.replace(/\\"/g, '"')

  // 1. Title & primary category from BreadcrumbList JSON-LD
  let label = ""
  let rawCategory = ""
  const bcMatch = unescaped.match(/"@type":"BreadcrumbList","itemListElement":\[(.*?)\]/)
  if (bcMatch) {
    const names = [...bcMatch[1].matchAll(/"name":"([^"]+)"/g)].map((m) => m[1])
    if (names.length >= 3) {
      rawCategory = names[1]
      label = names[2]
    }
  }
  if (!label) {
    const titleMatch = html.match(/<title>([^<–|-]+)/i)
    label = titleMatch ? titleMatch[1].trim() : slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
  }
  // Decode basic HTML entities if any
  label = label.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').trim()

  // 2. Collect all fontStyle objects: {"name":"...","weight":"400","file":"...woff2"}
  const styleRegex = /"fontStyle":\{([^}]+)\}/g
  const styles = []
  const seenFiles = new Set()
  for (const m of unescaped.matchAll(styleRegex)) {
    const block = m[1]
    const fileM = block.match(/"file":"([^"]+)"/)
    if (!fileM) continue
    const file = fileM[1]
    if (seenFiles.has(file)) continue
    seenFiles.add(file)
    const nameM = block.match(/"name":"([^"]+)"/)
    const weightM = block.match(/"weight":"?(\d+)"?/)
    const isItalic = /italic|oblique/i.test(nameM?.[1] ?? file) || /"style":"italic"/i.test(block)
    const weight = weightM ? Number(weightM[1]) : 400
    const isDefault = /"default":true/.test(block)
    styles.push({ name: nameM?.[1] ?? label, weight, italic: isItalic, file, isDefault })
  }

  // Fallback if only direct {"slug":"...","file":"..."} appeared
  if (styles.length === 0) {
    const directRegex = new RegExp(`"slug":"${slug}","file":"([^"]+)"`, "g")
    for (const m of unescaped.matchAll(directRegex)) {
      const file = m[1]
      if (seenFiles.has(file)) continue
      seenFiles.add(file)
      styles.push({ name: label, weight: 400, italic: false, file, isDefault: true })
    }
  }

  const variable = /"variable":true/i.test(unescaped) || styles.some((s) => /variable|\[wght\]/i.test(s.file))

  // Select upright core weights (400, 500, 600, 700) — or fallback to default/first upright cut
  const upright = styles.filter((s) => !s.italic)
  const pool = upright.length > 0 ? upright : styles
  const byWeight = new Map()
  for (const s of pool) {
    if (TARGET_WEIGHTS.has(s.weight) && !byWeight.has(s.weight)) {
      byWeight.set(s.weight, s)
    }
  }
  let chosen = [...byWeight.values()].sort((a, b) => a.weight - b.weight)
  if (chosen.length === 0 && pool.length > 0) {
    const def = pool.find((s) => s.isDefault) ?? pool.find((s) => s.weight === 400) ?? pool[0]
    chosen = [def]
  }

  return {
    id: slug,
    label,
    category: mapCategory(rawCategory),
    variable,
    styles: chosen.map((s) => ({
      weight: s.weight,
      file: s.file,
      format: s.file.toLowerCase().endsWith(".woff2") ? "woff2" : s.file.toLowerCase().endsWith(".woff") ? "woff" : "truetype",
    })),
  }
}

async function runPool(items, worker, concurrency = CONCURRENCY) {
  const results = new Array(items.length)
  let cursor = 0
  async function next() {
    while (cursor < items.length) {
      const idx = cursor++
      results[idx] = await worker(items[idx], idx)
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => next()))
  return results
}

async function main() {
  fs.mkdirSync(outFontsDir, { recursive: true })
  console.log("Fetching bestfreefonts.com sitemap...")
  const sm = await fetch("https://bestfreefonts.com/sitemap.xml").then((r) => r.text())
  const slugs = [...sm.matchAll(/<loc>https:\/\/bestfreefonts\.com\/([^</]+)<\/loc>/g)]
    .map((m) => m[1])
    .filter((s) => s && !s.startsWith("styles"))

  console.log(`Found ${slugs.length} font slugs. Scraping metadata & downloading core weights...`)

  let totalBytes = 0
  let totalFiles = 0
  let failed = []

  const entries = await runPool(slugs, async (slug, idx) => {
    try {
      const res = await fetch(`https://bestfreefonts.com/${slug}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const html = await res.text()
      const parsed = parseFontPage(slug, html)
      if (!parsed.styles.length) {
        failed.push(`${slug}: no font files found`)
        return null
      }

      const fontDir = path.join(outFontsDir, slug)
      fs.mkdirSync(fontDir, { recursive: true })

      const savedStyles = []
      for (const st of parsed.styles) {
        const dest = path.join(fontDir, st.file)
        if (!fs.existsSync(dest) || fs.statSync(dest).size === 0) {
          const fileUrl = `https://bestfreefonts.com/fonts/${encodeURIComponent(slug)}/${encodeURIComponent(st.file)}`
          const fRes = await fetch(fileUrl)
          if (!fRes.ok) {
            console.warn(`  warn: ${slug}/${st.file} -> HTTP ${fRes.status}`)
            continue
          }
          const buf = Buffer.from(await fRes.arrayBuffer())
          fs.writeFileSync(dest, buf)
          totalBytes += buf.length
          totalFiles++
        } else {
          totalBytes += fs.statSync(dest).size
          totalFiles++
        }
        savedStyles.push(st)
      }

      if (!savedStyles.length) {
        failed.push(`${slug}: all downloads failed`)
        return null
      }

      if ((idx + 1) % 25 === 0 || idx === slugs.length - 1) {
        console.log(`  processed ${idx + 1}/${slugs.length} (${totalFiles} files, ${(totalBytes / 1024 / 1024).toFixed(1)} MB)`)
      }

      return {
        id: parsed.id,
        label: parsed.label,
        category: parsed.category,
        variable: parsed.variable,
        files: savedStyles.map((s) => ({ w: s.weight, f: s.file })),
      }
    } catch (err) {
      failed.push(`${slug}: ${err.message}`)
      return null
    }
  })

  const catalog = entries.filter(Boolean).sort((a, b) => a.label.localeCompare(b.label))
  fs.writeFileSync(outManifest, JSON.stringify(catalog, null, 2) + "\n", "utf8")

  const byCat = catalog.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1
    return acc
  }, {})

  console.log(`\nSynced ${catalog.length}/${slugs.length} fonts (${totalFiles} font files, ${(totalBytes / 1024 / 1024).toFixed(2)} MB)`)
  console.log("Categories:", byCat)
  if (failed.length) {
    console.log("Failures:", failed.length, failed.slice(0, 15))
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
