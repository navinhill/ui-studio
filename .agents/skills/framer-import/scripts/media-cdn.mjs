#!/usr/bin/env node
/**
 * Industry-standard media optimization & Cloudflare R2 CDN pipeline for ui-studio templates.
 *
 * Commands:
 *   node media-cdn.mjs upload <slug> --src <dir> [--manifest-out <path>] [--credit "<owner>"] [--notice "<notice>"] [--status "optimized-reference"|"regenerated"]
 *   node media-cdn.mjs verify <slug> [--manifest <path>]
 *
 * Credentials:
 *   Reads from process.env first, then falls back to C:\Users\james\projects\infra\agency\.env.
 *   Never prints secret values.
 */
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { AwsClient } from "aws4fetch";
import sharp from "sharp";
import { optimize as optimizeSvg } from "svgo";

const DEFAULT_BUCKET = "ui-studio";
const DEFAULT_CDN_URL = "https://ui-studio-media.navinhill.com";
const DEFAULT_ACCOUNT_ID = "5fda12e0ca49798931b92e6f223d37b6";
const AGENCY_ENV_PATH = "C:\\Users\\james\\projects\\infra\\agency\\.env";
const REPO_ROOT = path.resolve(import.meta.dirname, "../../../..");

const CONTENT_TYPES = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".m4a": "audio/mp4",
  ".mp3": "audio/mpeg",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
};

const RASTER_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

function parseEnvFile(filePath) {
  const out = {};
  if (!fs.existsSync(filePath)) return out;
  for (const raw of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function loadConfig() {
  const fallback = parseEnvFile(AGENCY_ENV_PATH);
  const get = (...keys) => {
    for (const k of keys) {
      if (process.env[k]?.trim()) return process.env[k].trim();
    }
    for (const k of keys) {
      if (fallback[k]?.trim()) return fallback[k].trim();
    }
    return "";
  };
  return {
    bucket: get("UI_STUDIO_R2_BUCKET") || DEFAULT_BUCKET,
    cdnUrl: (get("UI_STUDIO_MEDIA_CDN_URL") || DEFAULT_CDN_URL).replace(/\/+$/, ""),
    accountId: get("UI_STUDIO_R2_ACCOUNT_ID", "LAKEHOUSE_R2_ACCOUNT_ID", "CLOUDFLARE_ACCOUNT_ID") || DEFAULT_ACCOUNT_ID,
    accessKeyId: get("UI_STUDIO_R2_ACCESS_KEY_ID", "LAKEHOUSE_R2_ACCESS_KEY_ID"),
    secretAccessKey: get("UI_STUDIO_R2_SECRET_ACCESS_KEY", "LAKEHOUSE_R2_SECRET_ACCESS_KEY"),
    cfToken: get("CLOUDFLARE_API_TOKEN", "CLOUDFLARE_YRKA_FULL_TOKEN"),
  };
}

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        flags[k] = next;
        i++;
      } else {
        flags[k] = true;
      }
    } else {
      positional.push(a);
    }
  }
  return { positional, flags };
}

function walkFiles(dir, prefix = "") {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results.push(...walkFiles(abs, rel));
    } else if (entry.isFile()) {
      results.push({ abs, rel });
    }
  }
  return results.sort((a, b) => a.rel.localeCompare(b.rel));
}

function sha256(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function createUploader(cfg) {
  const s3 = cfg.accessKeyId && cfg.secretAccessKey
    ? new AwsClient({ accessKeyId: cfg.accessKeyId, secretAccessKey: cfg.secretAccessKey, region: "auto", service: "s3" })
    : null;
  let useRestFallback = !s3;

  async function putViaRest(key, body, contentType, cacheControl) {
    if (!cfg.cfToken) {
      throw new Error("No Cloudflare API token available for R2 REST fallback.");
    }
    const encodedKey = key.split("/").map(encodeURIComponent).join("/");
    const url = `https://api.cloudflare.com/client/v4/accounts/${cfg.accountId}/r2/buckets/${cfg.bucket}/objects/${encodedKey}`;
    const res = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${cfg.cfToken}`,
        "Content-Type": contentType,
        "Cache-Control": cacheControl,
      },
      body,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`R2 REST PUT ${key} failed (${res.status}): ${text.slice(0, 240)}`);
    }
  }

  return async function putObject(key, body, contentType, cacheControl) {
    if (!useRestFallback && s3) {
      const encodedKey = key.split("/").map(encodeURIComponent).join("/");
      const url = `https://${cfg.accountId}.r2.cloudflarestorage.com/${cfg.bucket}/${encodedKey}`;
      const res = await s3.fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": contentType,
          "Cache-Control": cacheControl,
        },
        body,
      });
      if (res.ok) return "s3";
      if (res.status === 401 || res.status === 403) {
        useRestFallback = true;
      } else {
        const text = await res.text().catch(() => "");
        throw new Error(`R2 S3 PUT ${key} failed (${res.status}): ${text.slice(0, 240)}`);
      }
    }
    await putViaRest(key, body, contentType, cacheControl);
    return "rest";
  };
}

async function optimizeAsset(absPath, relPath) {
  const ext = path.extname(relPath).toLowerCase();
  const raw = fs.readFileSync(absPath);
  const originalBytes = raw.length;
  const contentType = CONTENT_TYPES[ext] || "application/octet-stream";

  if (RASTER_EXTS.has(ext)) {
    const pipeline = sharp(raw, { failOn: "none" }).rotate().resize({ width: 1920, withoutEnlargement: true });
    let encoded;
    if (ext === ".jpg" || ext === ".jpeg") {
      encoded = await pipeline.clone().jpeg({ quality: 82, mozjpeg: true }).toBuffer({ resolveWithObject: true });
    } else if (ext === ".png") {
      encoded = await pipeline.clone().png({ compressionLevel: 9, palette: true, quality: 85 }).toBuffer({ resolveWithObject: true });
    } else if (ext === ".webp") {
      encoded = await pipeline.clone().webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    } else {
      encoded = await pipeline.clone().avif({ quality: 68 }).toBuffer({ resolveWithObject: true });
    }

    // Never ship a larger file than the input if the input was already tightly compressed.
    const primaryBuf = encoded.data.length <= raw.length ? encoded.data : raw;
    const width = encoded.info.width;
    const height = encoded.info.height;

    const extras = [];
    if (ext === ".png" || ext === ".jpg" || ext === ".jpeg") {
      const webpOut = await pipeline.clone().webp({ quality: 82 }).toBuffer();
      const webpRel = relPath.replace(/\.[^.]+$/, ".webp");
      if (webpOut.length < primaryBuf.length) {
        extras.push({ rel: webpRel, buf: webpOut, contentType: "image/webp" });
      }
    }

    return {
      primary: { rel: relPath, buf: primaryBuf, contentType },
      extras,
      meta: {
        bytes: primaryBuf.length,
        originalBytes,
        width,
        height,
        sha256: sha256(primaryBuf),
        contentType,
        ...(extras.length ? { webp: extras[0].rel, webpBytes: extras[0].buf.length } : {}),
      },
    };
  }

  if (ext === ".svg") {
    const svgText = raw.toString("utf8");
    let outBuf = raw;
    try {
      const res = optimizeSvg(svgText, {
        multipass: true,
        plugins: ["preset-default"],
      });
      const candidate = Buffer.from(res.data, "utf8");
      if (candidate.length > 0 && candidate.length <= raw.length) outBuf = candidate;
    } catch {
      outBuf = raw;
    }
    return {
      primary: { rel: relPath, buf: outBuf, contentType },
      extras: [],
      meta: {
        bytes: outBuf.length,
        originalBytes,
        sha256: sha256(outBuf),
        contentType,
      },
    };
  }

  if (ext === ".mp4") {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ui-studio-media-"));
    try {
      const outMp4 = path.join(tmpDir, "out.mp4");
      const outPoster = path.join(tmpDir, "poster.webp");
      let primaryBuf = raw;
      try {
        execFileSync(
          "ffmpeg",
          [
            "-y",
            "-i",
            absPath,
            "-movflags",
            "+faststart",
            "-c:v",
            "libx264",
            "-crf",
            "26",
            "-preset",
            "medium",
            "-vf",
            "scale='min(1920,iw)':-2",
            "-c:a",
            "aac",
            "-b:a",
            "128k",
            outMp4,
          ],
          { stdio: "ignore" },
        );
        const transcoded = fs.readFileSync(outMp4);
        if (transcoded.length > 0 && transcoded.length < raw.length) {
          primaryBuf = transcoded;
        }
      } catch {
        primaryBuf = raw;
      }

      const extras = [];
      try {
        execFileSync(
          "ffmpeg",
          ["-y", "-ss", "00:00:00.5", "-i", absPath, "-frames:v", "1", "-vf", "scale='min(1280,iw)':-2", outPoster],
          { stdio: "ignore" },
        );
        if (fs.existsSync(outPoster)) {
          const posterBuf = fs.readFileSync(outPoster);
          const posterRel = relPath.replace(/\.mp4$/i, ".poster.webp");
          extras.push({ rel: posterRel, buf: posterBuf, contentType: "image/webp" });
        }
      } catch {
        // Optional poster extraction
      }

      return {
        primary: { rel: relPath, buf: primaryBuf, contentType },
        extras,
        meta: {
          bytes: primaryBuf.length,
          originalBytes,
          sha256: sha256(primaryBuf),
          contentType,
          ...(extras.length ? { poster: extras[0].rel, posterBytes: extras[0].buf.length } : {}),
        },
      };
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  return {
    primary: { rel: relPath, buf: raw, contentType },
    extras: [],
    meta: {
      bytes: raw.length,
      originalBytes,
      sha256: sha256(raw),
      contentType,
    },
  };
}

async function cmdUpload(slug, flags) {
  if (!slug) throw new Error("Usage: node media-cdn.mjs upload <slug> --src <dir>");
  const srcDir = flags.src ? path.resolve(flags.src) : path.join(REPO_ROOT, "packages/templates/assets", slug);
  if (!fs.existsSync(srcDir)) throw new Error(`Source directory not found: ${srcDir}`);

  const cfg = loadConfig();
  const putObject = createUploader(cfg);
  const files = walkFiles(srcDir);
  if (files.length === 0) throw new Error(`No files found in ${srcDir}`);

  const manifestOut = flags["manifest-out"]
    ? path.resolve(flags["manifest-out"])
    : path.join(REPO_ROOT, "packages/templates/src/templates", slug, "media-manifest.json");
  const status = flags.status === "regenerated" ? "regenerated" : "optimized-reference";

  const manifestFiles = {};
  let totalOriginal = 0;
  let totalOptimized = 0;
  let largestBytes = 0;
  let largestFile = "";
  let transportUsed = "";

  const IMMUTABLE_CC = "public, max-age=31536000, immutable";
  const MANIFEST_CC = "public, max-age=300, stale-while-revalidate=86400";

  // Concurrency-limited processing & upload (6 workers)
  const queue = [...files];
  const workers = Array.from({ length: Math.min(6, queue.length) }, async () => {
    while (queue.length > 0) {
      const item = queue.shift();
      const result = await optimizeAsset(item.abs, item.rel);
      const primaryKey = `templates/${slug}/${result.primary.rel}`;
      transportUsed = await putObject(primaryKey, result.primary.buf, result.primary.contentType, IMMUTABLE_CC);

      for (const extra of result.extras) {
        const extraKey = `templates/${slug}/${extra.rel}`;
        await putObject(extraKey, extra.buf, extra.contentType, IMMUTABLE_CC);
      }

      totalOriginal += result.meta.originalBytes;
      totalOptimized += result.meta.bytes;
      if (result.meta.bytes > largestBytes) {
        largestBytes = result.meta.bytes;
        largestFile = result.primary.rel;
      }

      manifestFiles[result.primary.rel] = {
        ...result.meta,
        status,
      };
    }
  });
  await Promise.all(workers);

  const sortedFiles = Object.fromEntries(Object.keys(manifestFiles).sort().map((k) => [k, manifestFiles[k]]));
  const manifest = {
    schemaVersion: 1,
    slug,
    generatedAt: new Date().toISOString(),
    cdnBase: `${cfg.cdnUrl}/templates/${slug}`,
    ...(flags.credit ? { credit: String(flags.credit) } : {}),
    ...(flags.notice ? { notice: String(flags.notice) } : {}),
    totals: {
      files: Object.keys(sortedFiles).length,
      originalBytes: totalOriginal,
      optimizedBytes: totalOptimized,
      savedPct: totalOriginal > 0 ? Number((((totalOriginal - totalOptimized) / totalOriginal) * 100).toFixed(1)) : 0,
    },
    files: sortedFiles,
  };

  const manifestJson = JSON.stringify(manifest, null, 2) + "\n";
  await putObject(`templates/${slug}/media-manifest.json`, Buffer.from(manifestJson, "utf8"), CONTENT_TYPES[".json"], MANIFEST_CC);

  fs.mkdirSync(path.dirname(manifestOut), { recursive: true });
  fs.writeFileSync(manifestOut, manifestJson, "utf8");

  console.log(
    JSON.stringify({
      ok: true,
      slug,
      transport: transportUsed,
      cdnBase: manifest.cdnBase,
      files: manifest.totals.files,
      originalMB: Number((totalOriginal / 1048576).toFixed(2)),
      optimizedMB: Number((totalOptimized / 1048576).toFixed(2)),
      savedPct: manifest.totals.savedPct,
      largestKB: Number((largestBytes / 1024).toFixed(1)),
      largestFile,
      manifestOut,
    }),
  );
}

async function cmdVerify(slug, flags) {
  if (!slug) throw new Error("Usage: node media-cdn.mjs verify <slug>");
  const cfg = loadConfig();
  const manifestPath = flags.manifest
    ? path.resolve(flags.manifest)
    : path.join(REPO_ROOT, "packages/templates/src/templates", slug, "media-manifest.json");
  if (!fs.existsSync(manifestPath)) throw new Error(`Manifest not found: ${manifestPath}`);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const fileNames = Object.keys(manifest.files || {});
  const samples = fileNames.slice(0, 2);
  const rasterSample = fileNames.find((f) => RASTER_EXTS.has(path.extname(f).toLowerCase()));

  const checks = [];
  const manifestUrl = `${cfg.cdnUrl}/templates/${slug}/media-manifest.json`;
  const mRes = await fetch(manifestUrl, { headers: { Origin: "http://127.0.0.1:4330" } });
  checks.push({
    url: manifestUrl,
    status: mRes.status,
    acao: mRes.headers.get("access-control-allow-origin"),
    cacheControl: mRes.headers.get("cache-control"),
    cfCache: mRes.headers.get("cf-cache-status"),
  });

  for (const name of samples) {
    const url = `${cfg.cdnUrl}/templates/${slug}/${name}`;
    const r1 = await fetch(url, { headers: { Origin: "http://127.0.0.1:4330" } });
    await r1.arrayBuffer();
    const r2 = await fetch(url, { headers: { Origin: "http://127.0.0.1:4330" } });
    await r2.arrayBuffer();
    checks.push({
      url,
      status: r2.status,
      contentType: r2.headers.get("content-type"),
      acao: r2.headers.get("access-control-allow-origin"),
      cacheControl: r2.headers.get("cache-control"),
      cfCache1: r1.headers.get("cf-cache-status"),
      cfCache2: r2.headers.get("cf-cache-status"),
    });
  }

  let imageTransform = null;
  if (rasterSample) {
    const tUrl = `${cfg.cdnUrl}/cdn-cgi/image/width=800,format=auto,quality=80/templates/${slug}/${rasterSample}`;
    const tr = await fetch(tUrl, {
      headers: {
        Origin: "http://127.0.0.1:4330",
        Accept: "image/avif,image/webp,*/*",
      },
    });
    const bytes = (await tr.arrayBuffer()).byteLength;
    imageTransform = {
      url: tUrl,
      status: tr.status,
      contentType: tr.headers.get("content-type"),
      cfCache: tr.headers.get("cf-cache-status"),
      cfResized: tr.headers.get("cf-resized"),
      bytes,
    };
  }

  const ok =
    checks.every((c) => c.status === 200 && c.acao === "*") &&
    (!imageTransform || (imageTransform.status === 200 && /image\/(avif|webp)/i.test(imageTransform.contentType || "")));

  console.log(JSON.stringify({ ok, slug, checks, imageTransform }, null, 2));
  if (!ok) process.exitCode = 1;
}

const { positional, flags } = parseArgs(process.argv.slice(2));
const [cmd, slug] = positional;
if (cmd === "upload") {
  await cmdUpload(slug, flags);
} else if (cmd === "verify") {
  await cmdVerify(slug, flags);
} else {
  console.error("Usage: node media-cdn.mjs <upload|verify> <slug> [options]");
  process.exit(1);
}
