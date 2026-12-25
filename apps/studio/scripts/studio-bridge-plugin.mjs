/**
 * Vite dev middleware bridging Agent MCP builds (.studio-builds/*.json) to the
 * live App Builder and Bento Builder UI via REST + Server-Sent Events (SSE).
 */
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

function readBuilds(dir) {
  if (!fs.existsSync(dir)) return []
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"))
  const builds = []
  for (const file of files) {
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))
      if (parsed && typeof parsed.id === "string" && parsed.doc) {
        builds.push(parsed)
      }
    } catch {
      // Ignore partially written files during rapid atomic writes
    }
  }
  builds.sort((a, b) => String(b.updatedAt ?? "").localeCompare(String(a.updatedAt ?? "")))
  return builds
}

function sendJson(res, status, data) {
  res.statusCode = status
  res.setHeader("Content-Type", "application/json; charset=utf-8")
  res.setHeader("Cache-Control", "no-store")
  res.end(JSON.stringify(data))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ""
    req.on("data", (chunk) => { raw += chunk })
    req.on("end", () => resolve(raw))
    req.on("error", reject)
  })
}

export function studioBridgePlugin(appDir) {
  const repoRoot = path.resolve(appDir, "../..")
  const themePkgDir = path.join(repoRoot, "packages/theme")
  const presetOverridesPath = path.join(themePkgDir, "scripts/sources/preset-overrides.json")
  const defaultOverridesPath = path.join(themePkgDir, "src/default-overrides.json")
  const buildPresetsScript = path.join(themePkgDir, "scripts/build-preset-data.mjs")
  const buildsDir = process.env.UI_STUDIO_BUILDS_DIR
    ? path.resolve(process.env.UI_STUDIO_BUILDS_DIR)
    : path.join(appDir, ".studio-builds")

  const readJsonFile = (filePath, fallback) => {
    try {
      if (!fs.existsSync(filePath)) return fallback
      return JSON.parse(fs.readFileSync(filePath, "utf8"))
    } catch {
      return fallback
    }
  }

  const writeJsonAtomic = (filePath, data) => {
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    const tmp = `${filePath}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n", "utf8")
    fs.renameSync(tmp, filePath)
  }

  const rebuildPresetData = () => {
    execFileSync(process.execPath, ["--experimental-strip-types", buildPresetsScript], {
      cwd: repoRoot,
      stdio: "pipe",
    })
  }

  const extractThemePatch = (theme, includeShell) => {
    const patch = {
      colors: theme.colors,
      typography: theme.typography,
      radius: theme.radius,
    }
    if (includeShell) {
      patch.shell = theme.shell
      patch.accessibility = theme.accessibility
    }
    return patch
  }

  return {
    name: "ui-studio-agent-bridge",
    configureServer(server) {
      fs.mkdirSync(buildsDir, { recursive: true })
      const clients = new Set()

      let broadcastTimer = null
      const broadcast = (reason = "updated") => {
        if (broadcastTimer) clearTimeout(broadcastTimer)
        broadcastTimer = setTimeout(() => {
          const payload = JSON.stringify({ type: "builds-changed", reason, at: new Date().toISOString() })
          for (const res of clients) {
            try {
              res.write(`data: ${payload}\n\n`)
            } catch {
              clients.delete(res)
            }
          }
        }, 40)
      }

      let watcher = null
      try {
        watcher = fs.watch(buildsDir, { persistent: false }, () => broadcast("fs"))
      } catch {
        watcher = null
      }

      server.httpServer?.on("close", () => {
        watcher?.close()
        for (const res of clients) {
          try { res.end() } catch { /* ignore */ }
        }
        clients.clear()
      })

      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? "/", "http://127.0.0.1")
        if (!url.pathname.startsWith("/__studio_api/")) {
          next()
          return
        }

        if (url.pathname === "/__studio_api/events" && req.method === "GET") {
          res.statusCode = 200
          res.setHeader("Content-Type", "text/event-stream")
          res.setHeader("Cache-Control", "no-cache")
          res.setHeader("Connection", "keep-alive")
          res.write(`data: ${JSON.stringify({ type: "connected", at: new Date().toISOString() })}\n\n`)
          clients.add(res)
          req.on("close", () => clients.delete(res))
          return
        }

        if (url.pathname === "/__studio_api/theme-presets/status" && req.method === "GET") {
          const overrides = readJsonFile(presetOverridesPath, {})
          const defaultOvr = readJsonFile(defaultOverridesPath, {})
          sendJson(res, 200, {
            devWritable: true,
            overrideIds: Object.keys(overrides),
            hasDefaultOverride: Object.keys(defaultOvr).length > 0,
          })
          return
        }

        const presetMatch = url.pathname.match(/^\/__studio_api\/theme-presets\/([a-z0-9][a-z0-9-]*)$/)
        if (presetMatch) {
          const id = presetMatch[1]

          if (req.method === "PUT" || req.method === "POST") {
            try {
              const body = JSON.parse(await readBody(req))
              const theme = body?.theme
              if (!theme || theme.version !== 1 || !theme.colors?.light || !theme.colors?.dark) {
                sendJson(res, 400, { error: "Invalid ThemeParams payload" })
                return
              }
              if (id === "default") {
                writeJsonAtomic(defaultOverridesPath, extractThemePatch(theme, true))
                sendJson(res, 200, {
                  ok: true,
                  id,
                  file: "packages/theme/src/default-overrides.json",
                })
                return
              }
              const overrides = readJsonFile(presetOverridesPath, {})
              overrides[id] = {
                ...(body.title ? { title: String(body.title).trim() } : {}),
                ...(body.badge ? { badge: String(body.badge).trim() } : {}),
                patch: extractThemePatch(theme, Boolean(body.includeShell)),
              }
              writeJsonAtomic(presetOverridesPath, overrides)
              rebuildPresetData()
              sendJson(res, 200, {
                ok: true,
                id,
                overrideIds: Object.keys(overrides),
                file: "packages/theme/scripts/sources/preset-overrides.json",
              })
            } catch (err) {
              sendJson(res, 500, { error: String(err?.message ?? err) })
            }
            return
          }

          if (req.method === "DELETE") {
            try {
              if (id === "default") {
                writeJsonAtomic(defaultOverridesPath, {})
                sendJson(res, 200, { ok: true, id, reverted: true })
                return
              }
              const overrides = readJsonFile(presetOverridesPath, {})
              delete overrides[id]
              writeJsonAtomic(presetOverridesPath, overrides)
              rebuildPresetData()
              sendJson(res, 200, { ok: true, id, reverted: true, overrideIds: Object.keys(overrides) })
            } catch (err) {
              sendJson(res, 500, { error: String(err?.message ?? err) })
            }
            return
          }
        }

        if (url.pathname === "/__studio_api/builds" && req.method === "GET") {
          sendJson(res, 200, { builds: readBuilds(buildsDir) })
          return
        }

        const match = url.pathname.match(/^\/__studio_api\/builds\/([a-zA-Z0-9_-]+)$/)
        if (match) {
          const id = match[1]
          const targetPath = path.join(buildsDir, `${id}.json`)

          if (req.method === "GET") {
            if (!fs.existsSync(targetPath)) {
              sendJson(res, 404, { error: "Build not found" })
              return
            }
            try {
              sendJson(res, 200, JSON.parse(fs.readFileSync(targetPath, "utf8")))
            } catch {
              sendJson(res, 500, { error: "Could not read build" })
            }
            return
          }

          if (req.method === "PUT" || req.method === "POST") {
            try {
              const body = JSON.parse(await readBody(req))
              const record = {
                id,
                title: String(body.title ?? body.doc?.name ?? id),
                mode: body.mode === "bento" ? "bento" : "app",
                updatedAt: new Date().toISOString(),
                updatedBy: body.updatedBy === "user" ? "user" : "agent",
                doc: body.doc,
              }
              fs.mkdirSync(buildsDir, { recursive: true })
              fs.writeFileSync(targetPath, JSON.stringify(record, null, 2) + "\n", "utf8")
              broadcast("write")
              sendJson(res, 200, record)
            } catch (err) {
              sendJson(res, 400, { error: String(err?.message ?? err) })
            }
            return
          }

          if (req.method === "DELETE") {
            if (fs.existsSync(targetPath)) {
              fs.unlinkSync(targetPath)
              broadcast("delete")
            }
            sendJson(res, 200, { ok: true, id })
            return
          }
        }

        sendJson(res, 404, { error: "Unknown studio API route" })
      })
    },
  }
}
