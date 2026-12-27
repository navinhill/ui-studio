#!/usr/bin/env node
// framer-rebuild.mjs — rebuild an archived Framer project (framer-templates archive) into a local static, inspectable site.
// Usage: node framer-rebuild.mjs <archiveProjectDir> <outProjectDir> <archiveAssetsDir>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ICON_CACHE = JSON.parse(fs.readFileSync(path.join(HERE, "lucide-icons.json"), "utf8")).icons;
const INSPECT_JS_TEXT = fs.readFileSync(path.join(HERE, "inspect.js"), "utf8");

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s) => esc(s).replace(/"/g, "&quot;");
const N = (v, d = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
const px = (v) => (typeof v === "number" ? v + "px" : String(v));
const SYS_FONTS = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const HTML_TAGS = new Set(["div","section","header","footer","nav","main","article","aside","ul","ol","li","form","span","figure","figcaption","address","details","summary","p","h1","h2","h3","h4","h5","h6","blockquote","pre","code","a","button","label","fieldset","legend"]);
const TEXT_KEYS = ["fontName","fontSize","fontStyle","fontWeight","lineHeight","letterSpacing","textColor","textAlignment","textTransform","textDecoration","textDecorationColor","textDecorationStyle","textDecorationThickness","openTypeFontFeatures","paragraphSpacing","textWrap","textTruncation"];
const ALIGN_MAP = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch", baseline: "baseline" };

function pick(obj, keys) { const o = {}; if (!obj) return o; for (const k of keys) if (obj[k] !== undefined) o[k] = obj[k]; return o; }
function slugifyIcon(name) { return String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
function tpSlug(id) { return String(id).replace(/[^A-Za-z0-9_-]/g, ""); }
function bpSlug(name) { return String(name || "bp").toLowerCase().replace(/[^a-z0-9]+/g, "-"); }
function normalizeRoute(p) { if (!p) return "/"; let s = String(p).trim(); if (!s.startsWith("/")) s = "/" + s; s = s.replace(/\/+$/, ""); return s === "" ? "/" : s; }
function routeToFile(route) { const p = String(route || "/").replace(/^\/+|\/+$/g, ""); return p === "" ? "index.html" : p + ".html"; }
function relHref(fromFile, toFile) {
  if (fromFile === toFile) return "";
  const rel = path.posix.relative(path.posix.dirname(fromFile), toFile);
  return rel || path.posix.basename(toFile);
}
function nameAttrs(node) {
  let s = "";
  if (node.name) s += ' data-framer-name="' + escAttr(node.name) + '"';
  if (node.elementId) s += ' id="' + escAttr(node.elementId) + '"';
  if (node.codeOverride) s += ' data-code-override="' + escAttr(node.codeOverride) + '"';
  return s;
}
function parseRouteTemplate(route) { const m = String(route).match(/^(.*\/):([A-Za-z0-9_]+)$/); return m ? { prefix: m[1], collectionId: m[2] } : null; }
function isReference(v) { return v && typeof v === "object" && v.type === "reference" && typeof v.id === "string"; }
function isTransformWrapper(v) { return v && typeof v === "object" && !Array.isArray(v) && v.from !== undefined && Array.isArray(v.transforms); }
function interpolateTemplate(str, collection, item) {
  if (typeof str !== "string") return "";
  return str.replace(/\{\{([^}]+)\}\}/g, (m, name) => { const v = (collection?.variables ?? []).find(v => v.name === name.trim()); return v ? String(item?.["$control__" + v.id] ?? "") : ""; });
}

class Rebuilder {
  constructor(archiveDir, outDir, archiveAssetsDir) {
    this.archiveDir = archiveDir; this.outDir = outDir; this.siteDir = path.join(outDir, "site"); this.archiveAssetsDir = archiveAssetsDir;
    this.placeholderStack = [];
    this.stats = { visited: 0, rendered: 0, byType: {}, skippedHidden: 0, skippedEmptyRepeat: 0, overlays: 0, codeInstances: 0, externalInstances: 0, localInstances: 0, unresolvedRefs: 0, unresolvedTokens: new Set(), unknownTransforms: new Set(), unknownTypes: {}, warnings: [], repeatItems: 0, iconsMissing: new Set(), errors: [], overrideNodes: 0, placeholderNodes: 0, missingComponents: [] };
    this.unresolvedLog = new Map();
    this.fontLinks = new Map();
    this.load();
  }

  bump(key, n = 1) { this.stats[key] = (this.stats[key] || 0) + n; }

  load() {
    this.meta = JSON.parse(fs.readFileSync(path.join(this.archiveDir, "meta.json"), "utf8"));
    this.tree = JSON.parse(fs.readFileSync(path.join(this.archiveDir, "tree.serialized.json"), "utf8"));
    this.root = this.tree;
    this.byId = new Map(); this.pages = []; this.designPages = []; this.components = new Map(); this.layoutTemplates = new Map(); this.collections = new Map();
    this.tokens = new Map(); this.presets = new Map(); this.varDefs = new Map(); this.externals = new Map();
    const walk = (n, parent) => {
      this.byId.set(n.id, n);
      const t = n.type;
      if (t === "WebPageNode") this.pages.push(n);
      else if (t === "DesignPageNode") this.designPages.push(n);
      else if (t === "ComponentNode") this.components.set(n.id, n);
      else if (t === "LayoutTemplateNode") this.layoutTemplates.set(n.id, n);
      else if (t === "CollectionNode") {
        this.collections.set(n.id, n);
        for (const v of n.variables ?? []) if (v && v.id) this.varDefs.set(v.id, v);
      } else if (t === "ColorStyleTokenNode") {
        const val = n.light ?? n.dark ?? null;
        if (val) this.tokens.set(n.id, val);
      } else if (t === "TextStylePresetNode") this.presets.set(n.id, n);
      else if (t === "ExternalModuleNode") this.externals.set(n.id, n);
      if (t === "ComponentNode" || t === "LayoutTemplateNode") for (const v of n.variables ?? []) if (v && v.id && !this.varDefs.has(v.id)) this.varDefs.set(v.id, v);
      for (const c of n.children ?? []) walk(c, n);
    };
    walk(this.tree, null);
    this.collectionItems = (coll) => (coll.children ?? []).filter(n => n.type === "CollectionItemNode");
    this.collectionVarDefs = (coll) => new Map((coll.variables ?? []).map(v => [v.id, v]));
  }

  // ---------------- value & reference resolution ----------------
  lookupRef(ref, ctx) {
    const { id, providerId } = ref;
    if (typeof id === "string" && id.endsWith("-item-count")) {
      const base = id.slice(0, -11); const nd = this.byId.get(base);
      if (nd && nd.collectionList) { const coll = this.collections.get(nd.collectionList.collection); return coll ? this.collectionItems(coll).length : 0; }
      return 0;
    }
    if (typeof id === "string" && id.endsWith("-id")) {
      const cid = id.slice(0, -3);
      for (let i = ctx.listScopes.length - 1; i >= 0; i--) if (ctx.listScopes[i].collectionId === cid) return ctx.listScopes[i].item.id;
      if (ctx.detail && ctx.detail.collectionId === cid) return ctx.detail.item.id;
    }
    for (let i = ctx.repeatScopes.length - 1; i >= 0; i--) {
      const rs = ctx.repeatScopes[i];
      if (id === rs.arrayVarId) return rs.element;
      if (rs.providerIds.has(providerId)) {
        if (rs.element && typeof rs.element === "object" && id in rs.element) return rs.element[id];
        return rs.element;
      }
    }
    for (let i = ctx.listScopes.length - 1; i >= 0; i--) {
      const ls = ctx.listScopes[i];
      if (ls.providerIds.has(providerId) || providerId === undefined || ls.collectionId === providerId) return this.itemValue(ls.item, id, ls.varDefs.get(id));
    }
    if (ctx.detail && (providerId === ctx.detail.pageId || providerId === ctx.detail.collectionId)) return this.itemValue(ctx.detail.item, id, ctx.detail.varDefs.get(id));
    if (ctx.pageVars && ctx.pageVars.pageId === providerId) { if (ctx.pageVars.values.has(id)) return ctx.pageVars.values.get(id); return undefined; }
    for (let i = ctx.compScopes.length - 1; i >= 0; i--) {
      const cs = ctx.compScopes[i];
      if (cs.providerId === providerId) { if (cs.values.has(id)) return cs.values.get(id); return undefined; }
    }
    this.stats.unresolvedRefs++;
    const key = String(providerId) + ":" + id;
    this.unresolvedLog.set(key, (this.unresolvedLog.get(key) || 0) + 1);
    return undefined;
  }
  itemValue(item, id, varDef) {
    const raw = item ? item["$control__" + id] : undefined;
    if (raw === undefined) return varDef && varDef.initialValue !== undefined ? varDef.initialValue : undefined;
    return raw;
  }
  resolve(v, ctx) {
    if (v === null || typeof v !== "object") return v;
    if (Array.isArray(v)) return v.map(x => this.resolve(x, ctx));
    if (isReference(v)) { const val = this.lookupRef(v, ctx); return this.resolve(val, ctx); }
    if (isTransformWrapper(v)) { const base = this.resolve(v.from, ctx); return this.applyTransforms(base, v, ctx); }
    return v;
  }
  applyTransforms(value, wrapper, ctx) {
    let v = value; const fromRef = isReference(wrapper.from) ? wrapper.from : null; const varDef = fromRef ? this.varDefs.get(fromRef.id) : null;
    for (const t of wrapper.transforms ?? []) {
      const name = t && t.name;
      try {
        switch (name) {
          case "isSet": v = v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && v.length === 0); break;
          case "negate": v = !v; break;
          case "equals": { const target = (t.value && typeof t.value === "object") ? this.resolve(t.value, wrapper._valueCtx || ctx) : t.value; if (target === undefined || target === null || target === "") { v = true; break; } v = v === target || String(v) === String(target); break; }
          case "contains": { const target = (t.value && typeof t.value === "object") ? this.resolve(t.value, wrapper._valueCtx || ctx) : t.value; if (target === undefined || target === null || target === "") { v = true; break; } v = String(v ?? "").toLowerCase().includes(String(target).toLowerCase()); break; }
          case "convertFromBoolean": v = v ? t.truthy : t.falsy; break;
          case "optionToDisplayName": { const c = varDef && Array.isArray(varDef.cases) ? varDef.cases.find(c => c.id === v) : null; v = c ? c.name : v; break; }
          case "convertFromString": { const c = Array.isArray(t.cases) ? t.cases.find(c => c.from === v) : null; v = c ? c.to : v; break; }
          case "toString": v = v === undefined || v === null ? "" : String(v); break;
          case "numberToString": { const n = Number(v); if (!Number.isFinite(n)) { v = ""; break; } const opts = { style: t.style || "decimal", notation: t.notation || "standard" }; if (t.currency) opts.currency = t.currency; if (t.grouping !== undefined) opts.useGrouping = !!t.grouping; if (t.compactDisplay) opts.compactDisplay = t.compactDisplay; if (t.minimumFractionDigits !== undefined) opts.minimumFractionDigits = t.minimumFractionDigits; if (t.maximumFractionDigits !== undefined) opts.maximumFractionDigits = t.maximumFractionDigits; try { v = new Intl.NumberFormat("en-US", opts).format(n); } catch { v = String(n); } break; }
          case "toDateString": { const d = new Date(v); if (isNaN(d.getTime())) { v = ""; break; } const opts = {}; for (const k of ["dateStyle","timeStyle","year","month","day","weekday","hour","minute","second","timeZone","era","dayPeriod"]) if (t[k] !== undefined) opts[k] = t[k]; if (!opts.dateStyle && !opts.year && !opts.month && !opts.day) opts.dateStyle = "medium"; if (!opts.timeStyle && !opts.dateStyle && (opts.hour || opts.minute)) opts.timeStyle = "short"; try { v = new Intl.DateTimeFormat("en-US", opts).format(d); } catch { v = d.toDateString(); } if (t.capitalize && typeof v === "string") v = v.charAt(0).toUpperCase() + v.slice(1); break; }
          case "suffix": v = String(v ?? "") + (t.value ?? ""); break;
          case "prefix": v = (t.value ?? "") + String(v ?? ""); break;
          case "toLowerCase": v = String(v ?? "").toLowerCase(); break;
          case "toUpperCase": v = String(v ?? "").toUpperCase(); break;
          default: this.stats.unknownTransforms.add(name);
        }
      } catch (e) { this.stats.warnings.push("transform " + name + " failed: " + String(e).slice(0, 120)); }
    }
    return v;
  }

  resolveColorString(str, ctx) {
    if (typeof str !== "string") return str;
    let out = str;
    for (let pass = 0; pass < 5; pass++) {
      let changed = false;
      out = out.replace(/var\(--token-([^,()]+?)(?:,\s*([^()]+))?\)/g, (m, id, fb) => {
        changed = true; const key = id.trim(); const tok = this.tokens.get(key);
        if (tok) return tok;
        if (fb && fb.trim()) return fb.trim();
        this.stats.unresolvedTokens.add(key); return "#b8b8b8";
      });
      if (!changed) break;
    }
    return out;
  }

  // ---------------- text style helpers ----------------
  presetFor(id) { const p = this.presets.get(id); if (!p) return {}; return pick(p, TEXT_KEYS.concat(["tag"])); }
  fontFamily(name) {
    const n = String(name); const fb = /mono|courier|consol|code/i.test(n) ? 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' : SYS_FONTS;
    return '"' + n.replace(/"/g, "") + '", ' + fb;
  }
  noteFont(style) {
    if (!style || !style.fontName) return;
    const fam = String(style.fontName); let weights = this.fontLinks.get(fam); if (!weights) { weights = new Set(); this.fontLinks.set(fam, weights); }
    const w = N(style.fontWeight, 400); weights.add(Math.min(900, Math.max(100, Math.round(w / 100) * 100)));
  }
  textStyleCss(style) {
    const d = [];
    if (!style) return "";
    if (style.fontName) { this.noteFont(style); d.push("font-family:" + this.fontFamily(style.fontName)); }
    if (style.fontSize !== undefined) d.push("font-size:" + (typeof style.fontSize === "number" ? style.fontSize + "px" : style.fontSize));
    if (style.fontWeight !== undefined) d.push("font-weight:" + style.fontWeight);
    if (style.fontStyle) d.push("font-style:" + style.fontStyle);
    if (style.lineHeight !== undefined) d.push("line-height:" + style.lineHeight);
    if (style.letterSpacing !== undefined) d.push("letter-spacing:" + (typeof style.letterSpacing === "number" ? style.letterSpacing + "px" : style.letterSpacing));
    if (style.textColor !== undefined) d.push("color:" + this.resolveColorString(String(style.textColor), null));
    if (style.textAlignment) d.push("text-align:" + (style.textAlignment === "start" ? "left" : style.textAlignment === "end" ? "right" : style.textAlignment));
    if (style.textTransform && style.textTransform !== "none") d.push("text-transform:" + style.textTransform);
    if (style.textDecoration && style.textDecoration !== "none") d.push("text-decoration-line:" + style.textDecoration);
    if (style.textDecorationColor) d.push("text-decoration-color:" + this.resolveColorString(String(style.textDecorationColor), null));
    if (style.textDecorationStyle) d.push("text-decoration-style:" + style.textDecorationStyle);
    if (style.textDecorationThickness) d.push("text-decoration-thickness:" + px(style.textDecorationThickness));
    if (style.openTypeFontFeatures && typeof style.openTypeFontFeatures === "object") {
      const feats = Object.entries(style.openTypeFontFeatures).map(([tag, val]) => '"' + tag + '" ' + val);
      if (feats.length) d.push("font-feature-settings:" + feats.join(", "));
    }
    if (style.textWrap === "balance") d.push("text-wrap:balance");
    if (style.textTruncation) { d.push("display:-webkit-box", "-webkit-box-orient:vertical", "-webkit-line-clamp:" + N(style.textTruncation, 2), "overflow:hidden"); }
    return d.join(";");
  }

  // ---------------- styling ----------------
  fillPosition(node) {
    const x = node.fillImagePositionX, y = node.fillImagePositionY;
    if (x === undefined && y === undefined) return "center";
    const cx = x === undefined ? "center" : (typeof x === "number" ? Math.round(x * 100) + "%" : String(x));
    const cy = y === undefined ? "center" : (typeof y === "number" ? Math.round(y * 100) + "%" : String(y));
    return cx + " " + cy;
  }
  fillDecls(node, ctx) {
    const rootPrefix = ctx.page?.rootPrefix ?? "";
    const fill = this.resolve(node.fill, ctx);
    const d = [];
    const apply = (f) => {
      if (f === undefined || f === null || f === "" || f === "transparent" || f === "none") return;
      if (typeof f === "string") {
        const m = f.match(/^data:framer\/asset-reference,([^?#]+)/);
        if (m) { const file = decodeURIComponent(m[1]); d.push('background-image:url("' + rootPrefix + "assets/" + encodeURI(file) + '")', "background-size:cover", "background-repeat:no-repeat", "background-position:" + this.fillPosition(node)); return; }
        if (/^data:image\//.test(f)) { d.push('background-image:url("' + f + '")', "background-size:cover", "background-position:center"); return; }
        const resolved = this.resolveColorString(f, ctx);
        if (/gradient\(/.test(resolved)) d.push("background-image:" + resolved);
        else if (/^url\(/.test(resolved)) d.push("background-image:" + resolved, "background-size:cover");
        else d.push("background-color:" + resolved);
        return;
      }
      if (typeof f === "object") {
        if (typeof f.src === "string") { apply(f.src); return; }
        if (typeof f.value === "string") { apply(f.value); return; }
      }
    };
    apply(fill);
    return d;
  }
  borderDecls(node, ctx) {
    const d = [];
    const b = this.resolve(node.border, ctx);
    if (typeof b === "string" && b.trim() && b.trim() !== "none") { d.push("border:" + this.resolveColorString(b, ctx)); return d; }
    const style = this.resolve(node.borderStyle, ctx) || "solid";
    const color = this.resolve(node.borderColor, ctx);
    for (const side of ["Top", "Right", "Bottom", "Left"]) {
      const w = this.resolve(node["border" + side], ctx);
      if (w === undefined || w === null || w === "" || w === "0px" || w === 0 || w === "0") continue;
      const c = this.resolve(node["border" + side + "Color"], ctx) || color;
      if (typeof w === "string" && /[a-z]/i.test(w.replace(/px|em|rem|%|vw|vh/gi, ""))) d.push("border-" + side.toLowerCase() + ":" + this.resolveColorString(w, ctx));
      else d.push("border-" + side.toLowerCase() + ":" + px(w) + " " + style + " " + (c ? this.resolveColorString(String(c), ctx) : "#000"));
    }
    if (!d.length && node.borderWidth) {
      const w = this.resolve(node.borderWidth, ctx);
      if (w && w !== "0px") d.push("border:" + px(w) + " " + style + " " + (color ? this.resolveColorString(String(color), ctx) : "#000"));
    }
    return d;
  }
  radiusDecls(node, ctx) {
    const d = [];
    const corners = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"];
    if (corners.some(c => node["radius" + c] !== undefined)) {
      for (const c of corners) { const v = this.resolve(node["radius" + c], ctx); if (v !== undefined) d.push("border-" + c.toLowerCase() + "-radius:" + px(v)); }
    } else if (node.radius !== undefined) { const v = this.resolve(node.radius, ctx); if (v !== undefined) d.push("border-radius:" + px(v)); }
    return d;
  }
  shadowDecls(node, ctx) {
    const d = [];
    const bs = this.resolve(node.boxShadows, ctx);
    if (!bs) return d;
    if (typeof bs === "string" && bs.trim()) d.push("box-shadow:" + bs);
    else if (Array.isArray(bs)) { const list = bs.filter(Boolean).map(s => typeof s === "string" ? s : (Array.isArray(s) ? s.join(" ") : "")); if (list.length) d.push("box-shadow:" + list.join(", ")); }
    return d;
  }
  widthHeightDecls(node, pinfo, ctx) {
    const d = []; const pl = pinfo?.parentLayout ?? "none";
    let w = node.width !== undefined ? this.resolve(node.width, ctx) : undefined;
    let h = node.height !== undefined ? this.resolve(node.height, ctx) : undefined;
    const ab = pinfo && pinfo._absWH; if (ab) { delete pinfo._absWH; w = ab.w === null ? undefined : ab.w; h = ab.h === null ? undefined : ab.h; }
    if (pinfo?.pageRootOverride) { w = "100%"; h = "auto"; }
    if (pinfo?.templateRoot) h = "auto";
    if (pinfo?.fillWidth) w = "100%";
    if (pinfo?.fillHeight) h = "100%";
    if (w !== undefined) {
      if (w === "1fr") { if (pl === "horizontal") d.push("flex:1 1 0%", "min-width:0"); else d.push("width:100%"); }
      else if (w === "auto" || w === "fit-content" || w === "min-content" || w === "max-content") d.push("width:" + w);
      else if (w !== null) d.push("width:" + px(w));
    }
    if (h !== undefined) {
      if (h === "1fr") { if (pl === "vertical") d.push("flex:1 1 0%", "min-height:0"); else d.push("height:100%"); }
      else if (h === "fit-image") { d.push("height:auto"); const ar = node.$rect && node.$rect.width && node.$rect.height ? node.$rect.width / node.$rect.height : null; if (ar) d.push("aspect-ratio:" + ar.toFixed(4)); }
      else if (h === "auto" || h === "fit-content" || h === "min-content" || h === "max-content") d.push("height:" + h);
      else if (h !== null) d.push("height:" + px(h));
    }
    for (const k of ["minWidth", "maxWidth", "minHeight", "maxHeight"]) { const v = this.resolve(node[k], ctx); if (v !== undefined && v !== null && v !== "none") d.push(k.replace(/[A-Z]/g, m => "-" + m.toLowerCase()) + ":" + (typeof v === "number" ? v + "px" : v)); }
    if (node.aspectRatio !== undefined && h !== "fit-image") { const ar = this.resolve(node.aspectRatio, ctx); if (typeof ar === "number") d.push("aspect-ratio:" + ar); }
    return d;
  }
  // Absolute children: Framer renders them at the canvas $rect box (relative to the parent's $rect), with pins
  // (left/right/top/bottom) turning into edge constraints. Verified against the published Framer site's CSS:
  //  - box fills parent            -> inset: 0
  //  - pinned left+right           -> left + right (fluid width)
  //  - pinned top+bottom           -> top + bottom (fluid height)
  //  - single-side pin             -> pin + fixed size from $rect
  absBoxDecls(node, pinfo, ctx) {
    const parent = pinfo.parentNode; const r = node.$rect, pr = parent && parent.$rect;
    if (!r || !pr || !(r.width > 0) || !(r.height > 0) || !(pr.width > 0) || !(pr.height > 0)) return null;
    if (typeof r.x !== "number" || typeof r.y !== "number") return null;
    const eps = 2;
    const relL = r.x - pr.x, relT = r.y - pr.y, rw = r.width, rh = r.height;
    const rawL = this.resolve(node.left, ctx), rawT = this.resolve(node.top, ctx), rawR = this.resolve(node.right, ctx), rawB = this.resolve(node.bottom, ctx);
    const isNum = (v) => v !== undefined && v !== null && v !== "";
    const out = { pos: [], w: null, h: null };
    // fills the whole parent
    if (Math.abs(relL) <= eps && Math.abs(relT) <= eps && Math.abs(rw - pr.width) <= eps && Math.abs(rh - pr.height) <= eps) {
      out.pos.push("left:0px", "top:0px", "right:0px", "bottom:0px");
      return out;
    }
    // horizontal
    if (isNum(rawL) && isNum(rawR)) out.pos.push("left:" + px(rawL), "right:" + px(rawR));
    else if (Math.abs(relL) <= eps && Math.abs(relL + rw - pr.width) <= eps) out.pos.push("left:0px", "right:0px");
    else if (isNum(rawR) && !isNum(rawL)) { out.pos.push("right:" + px(rawR)); out.w = rw + "px"; }
    else if (relL > eps && Math.abs(relL + rw - pr.width) <= eps) { out.pos.push("right:" + (pr.width - relL - rw) + "px"); out.w = rw + "px"; }
    else { out.pos.push("left:" + relL + "px"); out.w = rw + "px"; }
    // vertical
    if (isNum(rawT) && isNum(rawB)) out.pos.push("top:" + px(rawT), "bottom:" + px(rawB));
    else if (Math.abs(relT) <= eps && Math.abs(relT + rh - pr.height) <= eps) out.pos.push("top:0px", "bottom:0px");
    else if (isNum(rawB) && !isNum(rawT)) { out.pos.push("bottom:" + px(rawB)); out.h = rh + "px"; }
    else if (relT > eps && Math.abs(relT + rh - pr.height) <= eps) { out.pos.push("bottom:" + (pr.height - relT - rh) + "px"); out.h = rh + "px"; }
    else { out.pos.push("top:" + relT + "px"); out.h = rh + "px"; }
    return out;
  }
  positionDecls(node, pinfo, ctx) {
    const d = []; const pl = pinfo?.parentLayout ?? "none";
    if (pinfo?.root || pinfo?.isVariantRoot) { const rp = this.resolve(node.position, ctx); d.push("position:" + (rp === "fixed" || rp === "absolute" || rp === "sticky" ? rp : "relative")); if (rp === "sticky") d.push("top:0px"); return d; }
    let pos = this.resolve(node.position, ctx);
    if (!pos) pos = (pl === "none" && pinfo?.parentNode) ? "absolute" : "relative";
    d.push("position:" + pos);
    if (pos === "absolute" && pinfo?.parentNode) {
      const ab = this.absBoxDecls(node, pinfo, ctx);
      if (ab) { d.push(...ab.pos); if (pinfo) pinfo._absWH = { w: ab.w, h: ab.h }; return d; }
    }
    let left = this.resolve(node.left, ctx), top = this.resolve(node.top, ctx), right = this.resolve(node.right, ctx), bottom = this.resolve(node.bottom, ctx);
    if (pos === "absolute" && left === undefined && top === undefined && right === undefined && bottom === undefined && node.$rect && pinfo?.parentNode && pinfo.parentNode.$rect) {
      const pr = pinfo.parentNode.$rect, r = node.$rect; left = (r.x - pr.x) + "px"; top = (r.y - pr.y) + "px";
    }
    if (left !== undefined && left !== null) d.push("left:" + px(left));
    if (top !== undefined && top !== null) d.push("top:" + px(top));
    else if (pos === "sticky") d.push("top:0px");
    if (right !== undefined && right !== null) d.push("right:" + px(right));
    if (bottom !== undefined && bottom !== null) d.push("bottom:" + px(bottom));
    return d;
  }
  transformDecls(node, ctx) {
    const parts = [];
    const rot = this.resolve(node.rotation, ctx), rz = this.resolve(node.rotateZ, ctx);
    const deg = (rot && rot !== "0deg" ? N(rot) : 0) || (rz && rz !== "0deg" ? N(rz, 0) : 0);
    if (deg) parts.push("rotate(" + deg + "deg)");
    if (node.rotateX && N(node.rotateX)) parts.push("rotateX(" + N(node.rotateX) + "deg)");
    if (node.rotateY && N(node.rotateY)) parts.push("rotateY(" + N(node.rotateY) + "deg)");
    const sc = node.scale !== undefined ? N(this.resolve(node.scale, ctx), 1) : 1; if (sc !== 1) parts.push("scale(" + sc + ")");
    const tx = node.translateX !== undefined ? N(node.translateX) : 0, ty = node.translateY !== undefined ? N(node.translateY) : 0; if (tx || ty) parts.push("translate(" + tx + "px," + ty + "px)");
    if (node.rotateY && N(node.rotateY)) parts.push("perspective(" + (node.perspective ? px(node.perspective) : "800px") + ")");
    return parts.length ? parts.join(" ") : null;
  }
  boxStyle(node, pinfo, ctx) {
    const d = []; const pl = pinfo?.parentLayout ?? "none"; const layout = node.layout;
    if (layout === "stack") {
      d.push("display:flex", "flex-direction:" + (node.stackDirection === "horizontal" ? "row" : "column"));
      const jm = { start: "flex-start", center: "center", end: "flex-end" };
      d.push("justify-content:" + (jm[node.stackDistribution] ?? node.stackDistribution ?? "flex-start"));
      d.push("align-items:" + (ALIGN_MAP[node.stackAlignment] ?? "flex-start"));
      if (node.gap !== undefined && node.gap !== null) d.push("gap:" + px(node.gap));
      if (node.stackWrapEnabled) d.push("flex-wrap:wrap");
    } else if (layout === "grid") {
      d.push("display:grid");
      let cols = null;
      if (node.gridColumnWidth) cols = "repeat(" + (node.gridColumnCount ?? 1) + ", " + px(node.gridColumnWidth) + ")";
      else if (node.gridColumnCount) cols = "repeat(" + node.gridColumnCount + ", minmax(0, 1fr))";
      else if (node.gridColumnMinWidth) cols = "repeat(auto-fill, minmax(" + px(node.gridColumnMinWidth) + ", 1fr))";
      if (cols) d.push("grid-template-columns:" + cols);
      if (node.gridRowHeightType === "fixed" && node.gridRowHeight) d.push("grid-auto-rows:" + px(node.gridRowHeight));
      else if (node.gridRowHeightType === "auto" && node.gridRowCount && node.height && node.height !== "auto") d.push("grid-auto-rows:minmax(0, 1fr)");
      const ga = node.gridAlignment;
      if (ga && ga !== "start") { d.push("align-items:" + ALIGN_MAP[ga], "justify-items:" + ALIGN_MAP[ga]); }
    } else d.push("display:block");
    if (pl === "grid") {
      if (node.gridItemColumnSpan) d.push("grid-column:span " + node.gridItemColumnSpan);
      if (node.gridItemRowSpan) d.push("grid-row:span " + node.gridItemRowSpan);
      if (node.gridItemHorizontalAlignment) d.push("justify-self:" + (ALIGN_MAP[node.gridItemHorizontalAlignment] ?? node.gridItemHorizontalAlignment));
      if (node.gridItemVerticalAlignment) d.push("align-self:" + (ALIGN_MAP[node.gridItemVerticalAlignment] ?? node.gridItemVerticalAlignment));
    }
    d.push(...this.positionDecls(node, pinfo, ctx));
    d.push(...this.widthHeightDecls(node, pinfo, ctx));
    if (node.padding !== undefined && node.padding !== null) d.push("padding:" + px(node.padding));
    else {
      const pt = node.paddingTop, pr = node.paddingRight, pb = node.paddingBottom, plf = node.paddingLeft;
      if (pt !== undefined || pr !== undefined || pb !== undefined || plf !== undefined) d.push("padding:" + px(pt ?? 0) + " " + px(pr ?? 0) + " " + px(pb ?? 0) + " " + px(plf ?? 0));
    }
    d.push(...this.fillDecls(node, ctx));
    d.push(...this.borderDecls(node, ctx));
    d.push(...this.radiusDecls(node, ctx));
    d.push(...this.shadowDecls(node, ctx));
    const op = this.resolve(node.opacity, ctx); if (op !== undefined && op !== null && op !== 1) d.push("opacity:" + op);
    const ov = this.resolve(node.overflow, ctx); if (ov) d.push("overflow:" + (ov === "clip" ? "hidden" : ov));
    const z = this.resolve(node.zIndex, ctx); if (z !== undefined && z !== null && z !== 0 && z !== "0") d.push("z-index:" + z);
    if (node.backgroundBlur) d.push("backdrop-filter:blur(" + px(node.backgroundBlur) + ")");
    if (node.blendingMode && node.blendingMode !== "normal") d.push("mix-blend-mode:" + node.blendingMode);
    if (node.grayscale) d.push("filter:grayscale(" + node.grayscale + ")");
    if (node.cursor) d.push("cursor:" + node.cursor);
    if (node.pointerEvents === false) d.push("pointer-events:none");
    const tr = this.transformDecls(node, ctx); if (tr) d.push("transform:" + tr);
    if (node.transformOriginX !== undefined || node.transformOriginY !== undefined) d.push("transform-origin:" + (node.transformOriginX ?? "50%") + " " + (node.transformOriginY ?? "50%"));
    return d.join(";");
  }

  // ---------------- rendering ----------------
  parentLayoutOf(node) { if (node.layout === "stack") return node.stackDirection === "horizontal" ? "horizontal" : "vertical"; if (node.layout === "grid") return "grid"; return "none"; }

  renderNode(node, ctx, pinfo) {
    if (!node || typeof node !== "object") return "";
    try { return this._renderNode(node, ctx, pinfo); }
    catch (e) { this.stats.errors.push({ id: node.id, type: node.type, msg: String(e).slice(0, 200) }); return '<div class="node-error" data-id="' + escAttr(node.id || "") + '"></div>'; }
  }
  _renderNode(node, ctx, pinfo) {
    this.bump("visited");
    if (node.visible !== undefined) {
      let vis; try { vis = this.resolve(node.visible, ctx); } catch { vis = node.visible; }
      if (vis === false) { this.bump("skippedHidden"); return ""; }
    }
    if (node.repeat) {
      const arr = this.resolve(node.repeat, ctx);
      if (Array.isArray(arr)) {
        let html = ""; const n2 = { ...node }; delete n2.repeat;
        const ids = new Set([node.id, node.$originalId, node.$groundNodeId, node.repeat.id].filter(Boolean));
        for (const el of arr) {
          this.bump("repeatItems");
          html += this.renderNode(n2, { ...ctx, repeatScopes: [...ctx.repeatScopes, { providerIds: ids, element: el, arrayVarId: node.repeat.id }] }, pinfo);
        }
        return html;
      }
      this.bump("skippedEmptyRepeat"); return "";
    }
    switch (node.type) {
      case "RichTextNode": return this.renderRichText(node, ctx, pinfo);
      case "ComponentInstanceNode": return this.renderInstance(node, ctx, pinfo);
      case "IconNode": return this.renderIcon(node, ctx, pinfo);
      case "PathNode": return this.renderPath(node, ctx, pinfo);
      case "SVGNode": return this.renderSvg(node, ctx, pinfo);
      case "FormPlainTextInputNode": case "FormSelectNode": return this.renderForm(node, ctx, pinfo);
      case "FixedOverlayNode": { this.bump("overlays"); const inner = (node.children ?? []).map(c => this.renderNode(c, ctx, { parentLayout: "none", parentNode: node })).join(""); return '<div class="overlay-hidden" style="display:none" data-id="' + escAttr(node.id) + '" data-type="FixedOverlayNode">' + inner + "</div>"; }
      case "PlaceholderNode": { this.bump("placeholderNodes"); return this.placeholderStack.length ? this.placeholderStack[this.placeholderStack.length - 1] : ""; }
      case "ComponentNode": case "CollectionNode": case "CollectionItemNode": case "TextBlock": case "TextRun": case "LayoutTemplateNode": case "WebPageNode": return "";
      default:
        if (/^Form/.test(node.type)) return this.renderForm(node, ctx, pinfo);
        return this.renderFrame(node, ctx, pinfo);
    }
  }

  resolveLink(node, ctx) {
    const rawLink = node.link; if (!rawLink) return null;
    let link; try { link = this.resolve(rawLink, ctx); } catch { return null; }
    if (!link) return null;
    if (typeof link === "string") return { href: this.rewriteHref(link, ctx), openInNewTab: false };
    if (typeof link !== "object") return null;
    const hrefRaw = link.href !== undefined ? link.href : null;
    if (hrefRaw === null) return null;
    const href = this.materializeHref(hrefRaw, ctx);
    if (!href) return null;
    return { href: this.rewriteHref(href, ctx), openInNewTab: !!link.openInNewTab, rel: link.rel || "" };
  }
  materializeHref(h, ctx) {
    if (h === undefined || h === null) return null;
    if (typeof h === "string") return h;
    if (typeof h === "object") {
      if (isReference(h) || isTransformWrapper(h)) { const v = this.resolve(h, ctx); return typeof v === "string" ? v : (v && typeof v.href === "string" ? v.href : null); }
      let base = h.href !== undefined ? this.materializeHref(h.href, ctx) : null;
      if (!base && typeof h.path === "string") base = h.path;
      if (base && h.collectionItem) {
        const slugVal = this.resolve(h.collectionItem, ctx);
        const slug = typeof slugVal === "string" ? slugVal : (slugVal && slugVal.slug) || "";
        base = base.replace(/:[^/]+/g, encodeURIComponent(slug));
      }
      return base;
    }
    return null;
  }
  rewriteHref(href, ctx) {
    if (href === undefined || href === null) return null;
    let h = String(href).trim(); if (!h) return null;
    if (/^(https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(h)) return h;
    if (h.startsWith("#")) return h;
    let hash = "", query = "";
    const hi = h.indexOf("#"); if (hi >= 0) { hash = h.slice(hi); h = h.slice(0, hi); }
    const qi = h.indexOf("?"); if (qi >= 0) { query = h.slice(qi); h = h.slice(0, qi); }
    const norm = normalizeRoute(h);
    const target = this.urlMap.get(norm);
    const currentFile = ctx.page?.file ?? "index.html";
    if (target) {
      if (target === currentFile && query === "") return (hash || "#top");
      return relHref(currentFile, target) + query + hash;
    }
    return href;
  }

  renderFrame(node, ctx, pinfo) {
    const pl = this.parentLayoutOf(node);
    const childInfo = { parentLayout: pl, parentNode: node };
    let inner = "";
    if (node.collectionList) inner = this.renderCollectionChildren(node, ctx, pl);
    else for (const c of node.children ?? []) inner += this.renderNode(c, ctx, childInfo);
    if (node.codeOverride) this.bump("overrideNodes");
    const link = this.resolveLink(node, ctx);
    const tag = link ? "a" : (node.htmlTag && HTML_TAGS.has(String(node.htmlTag).toLowerCase()) ? String(node.htmlTag).toLowerCase() : "div");
    const style = this.boxStyle(node, pinfo, ctx);
    const cls = "n t-" + String(node.type).toLowerCase().replace(/[^a-z0-9]+/g, "-");
    this.bump("rendered");
    return "<" + tag + ' class="' + cls + (link ? " nl" : "") + '" data-id="' + escAttr(node.id) + '" data-type="' + escAttr(node.type) + '"' + nameAttrs(node) + (link ? ' href="' + escAttr(link.href || "#") + '"' + (link.openInNewTab ? ' target="_blank" rel="' + escAttr(link.rel || "noopener noreferrer") + '"' : (link.rel ? ' rel="' + escAttr(link.rel) + '"' : "")) : "") + ' style="' + escAttr(style) + '">' + inner + "</" + tag + ">";
  }

  // ---- collection lists ----
  isRepeatedChild(child, repId) { return !!repId && (child.id === repId || (typeof child.id === "string" && child.id.endsWith(repId)) || child.$originalId === repId); }
  renderCollectionChildren(node, ctx, pl) {
    const cl = node.collectionList; const coll = this.collections.get(cl.collection);
    if (!coll) { this.stats.warnings.push("collection list references unknown collection " + cl.collection); return (node.children ?? []).map(c => this.renderNode(c, ctx, { parentLayout: pl, parentNode: node })).join(""); }
    const varDefs = this.collectionVarDefs(coll);
    const providerIds = new Set([node.id, node.$originalId, node.$groundNodeId, cl.repeatedDescendantId].filter(Boolean));
    for (const c of node.children ?? []) if (this.isRepeatedChild(c, cl.repeatedDescendantId)) { providerIds.add(c.id); providerIds.add(c.$groundNodeId); }
    const makeScope = (item) => ({ providerIds, collectionId: cl.collection, item, varDefs });
    let items = this.collectionItems(coll).slice();
    if (Array.isArray(cl.sorting) && cl.sorting.length) {
      items.sort((a, b) => {
        for (const s of cl.sorting) {
          const vid = s.variable && s.variable.id; if (!vid) continue;
          const av = this.resolve(s.variable, { ...ctx, listScopes: [...ctx.listScopes, makeScope(a)] });
          const bv = this.resolve(s.variable, { ...ctx, listScopes: [...ctx.listScopes, makeScope(b)] });
          if (av === bv) continue;
          let cmp;
          if (typeof av === "number" && typeof bv === "number") cmp = av - bv;
          else { const da = Date.parse(String(av)), db = Date.parse(String(bv)); const an = Number(av), bn = Number(bv); if (Number.isFinite(da) && Number.isFinite(db) && String(av).includes("-")) cmp = da - db; else if (av !== "" && bv !== "" && Number.isFinite(an) && Number.isFinite(bn)) cmp = an - bn; else cmp = String(av ?? "").localeCompare(String(bv ?? "")); }
          if (cmp !== 0) return s.direction === "desc" ? -cmp : cmp;
        }
        return 0;
      });
    }
    if (Array.isArray(cl.filters) && cl.filters.length) {
      items = items.filter(item => {
        const scope = makeScope(item);
        const results = cl.filters.map(f => {
          const vctx = { ...ctx, listScopes: [...ctx.listScopes, scope] };
          const val = this.resolve(f.variableId, vctx);
          return !!this.applyTransforms(val, { from: f.variableId, transforms: f.transforms ?? [], _valueCtx: ctx }, vctx);
        });
        return cl.filtersOperator === "or" ? results.some(Boolean) : results.every(Boolean);
      });
    }
    if (cl.offset) items = items.slice(N(cl.offset)); if (cl.limit) items = items.slice(0, N(cl.limit));
    let html = ""; const repId = cl.repeatedDescendantId;
    for (const child of node.children ?? []) {
      if (this.isRepeatedChild(child, repId)) { for (const item of items) html += this.renderNode(child, { ...ctx, listScopes: [...ctx.listScopes, makeScope(item)] }, { parentLayout: pl, parentNode: node }); }
      else html += this.renderNode(child, ctx, { parentLayout: pl, parentNode: node });
    }
    return html;
  }

  // Recursively rewrite data:framer/asset-reference,... strings nested inside code-component props to local asset URLs.
  rewriteAssetRefs(v, rootPrefix) {
    if (typeof v === "string") {
      const m = v.match(/^data:framer\/asset-reference,([^?#]+)/);
      if (m) { let file = m[1]; try { file = decodeURIComponent(file); } catch {} return (rootPrefix || "") + "assets/" + encodeURI(file); }
      return v;
    }
    if (Array.isArray(v)) return v.map(x => this.rewriteAssetRefs(x, rootPrefix));
    if (v && typeof v === "object") { const o = {}; for (const k of Object.keys(v)) o[k] = this.rewriteAssetRefs(v[k], rootPrefix); return o; }
    return v;
  }

  // ---- external library components (not present in the archive's component payload) ----
  renderExternal(node, ctx, style, display, compId) {
    const props = {};
    for (const k of Object.keys(node)) { if (!k.startsWith("$control__")) continue; const name = k.slice(10); if (name === "variant") continue; props[name] = this.resolve(node[k], ctx); }
    const nm = String(display || "").toLowerCase();
    const attrs = ' data-id="' + escAttr(node.id) + '" data-type="ComponentInstanceNode"' + nameAttrs(node) + ' data-external-component="' + escAttr(display) + '" data-external-id="' + escAttr(compId) + '"';
    // 1) invisible utility helpers — no visual output on the published site
    if (/smooth scroll|jump preventer/.test(nm) || compId === "h8ioHyt4BUxuvVCE1Q10" || compId === "Yppqt3Cs3Y8TZqvASnXl") {
      return '<div class="n cc cc-ext cc-ext-util"' + attrs + ' style="display:none" aria-hidden="true"></div>';
    }
    // 2) Framer "Embed" component — raw HTML embed (e.g. Google Maps iframe), rendered verbatim
    if (nm === "embed" && typeof props.html === "string" && props.html.trim()) {
      return '<div class="n cc cc-ext cc-ext-embed"' + attrs + ' style="' + escAttr(style) + '">' + props.html + "</div>";
    }
    // 3) YouTube component — lite facade (thumbnail + play button); click swaps in the real iframe
    if (nm === "youtube" && typeof props.url === "string") {
      const m = String(props.url).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
      const vid = m ? m[1] : "";
      const radius = typeof props.borderRadius === "string" ? props.borderRadius : "";
      const border = typeof props.border === "string" ? props.border : "";
      const bstyle = [radius ? "border-radius:" + radius : "", border ? "border:" + border : ""].filter(Boolean).join(";");
      const red = props.isRed === false ? "#111" : "#f00";
      const inner = vid
        ? '<img class="yt-thumb" src="https://i.ytimg.com/vi/' + escAttr(vid) + '/hqdefault.jpg" alt="" loading="lazy"><span class="yt-play" style="background:' + red + '"><svg viewBox="0 0 24 24" width="26" height="26" fill="#fff"><path d="M8 5v14l11-7z"/></svg></span>'
        : '<span class="cc-fallback"><b>YouTube</b><span>' + esc(String(props.url)) + "</span></span>";
      return '<div class="n cc cc-ext cc-ext-yt"' + attrs + ' data-yt="' + escAttr(vid) + '" data-yt-mute="' + (props.shouldMute === false ? "0" : "1") + '" style="' + escAttr(style + (bstyle ? ";" + bstyle : "")) + '">' + inner + "</div>";
    }
    // 4) Framer built-in "Video" component (canvas player). No source is stored on these instances -> neutral dark video tile
    if (compId === "lRDHiNWNVWmE0lqtoVHP" || nm === "video") {
      return '<div class="n cc cc-ext cc-ext-video"' + attrs + ' style="' + escAttr(style) + '"><span class="cc-video-badge"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span></div>';
    }
    // 5) Framer "Locale Selector" — single-locale static rebuild shows the active locale chip
    if (compId === "57FhkldN9P7x88MqAEaR" || nm === "locale selector") {
      return '<div class="n cc cc-ext cc-ext-locale"' + attrs + ' style="' + escAttr(style + ";display:inline-flex;flex-direction:row;align-items:center;justify-content:center;gap:4px;white-space:nowrap") + '"><span>EN</span><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></div>';
    }
    // generic fallback: subtle placeholder box
    return '<div class="n cc cc-ext"' + attrs + ' style="' + escAttr(style) + '"><div class="cc-fallback"><b>' + esc(display) + "</b><span>" + esc(compId) + "</span></div></div>";
  }

  // ---- local / code / external component instances ----
  renderInstance(node, ctx, pinfo) {
    const compId = String(node.component ?? "");
    const style = this.boxStyle(node, pinfo, ctx);
    const display = node.$componentDisplayName || compId;
    if (compId.startsWith("codeFile/")) {
      this.bump("codeInstances");
      const props = {};
      const rp = (ctx.page && ctx.page.rootPrefix) || "";
      for (const k of Object.keys(node)) { if (!k.startsWith("$control__")) continue; const name = k.slice(10); if (name === "variant") continue; props[name] = this.rewriteAssetRefs(this.resolve(node[k], ctx), rp); }
      if (node.codeOverride) this.bump("overrideNodes");
      return '<div class="n cc" data-id="' + escAttr(node.id) + '" data-type="ComponentInstanceNode"' + nameAttrs(node) + ' data-code-component="' + escAttr(compId) + '" data-code-props="' + escAttr(JSON.stringify(props)) + '" style="' + escAttr(style) + '"><div class="cc-fallback"><b>' + esc(display) + '</b><span>' + esc(compId) + "</span></div></div>";
    }
    const comp = this.components.get(compId);
    if (!comp) {
      this.bump("externalInstances"); this.stats.missingComponents.push(display + " (" + compId + ")");
      return this.renderExternal(node, ctx, style, display, compId);
    }
    this.bump("localInstances");
    const values = new Map();
    for (const v of comp.variables ?? []) values.set(v.id, comp["$control__" + v.id] !== undefined ? comp["$control__" + v.id] : v.initialValue);
    for (const k of Object.keys(comp)) if (k.startsWith("$control__")) values.set(k.slice(10), comp[k]);
    let vid = null; if (node.$control__variant !== undefined) vid = this.resolve(node.$control__variant, ctx);
    const kids = comp.children ?? [];
    let variant = vid ? kids.find(c => c.id === vid && !c.gesture) : null;
    if (!variant) variant = kids.find(c => c.$isPrimary) || kids.find(c => !c.gesture) || kids[0];
    if (!variant) { this.stats.warnings.push("component without variants: " + comp.name); return ""; }
    for (const k of Object.keys(variant)) if (k.startsWith("$control__")) values.set(k.slice(10), variant[k]);
    for (const k of Object.keys(node)) if (k.startsWith("$control__")) { const name = k.slice(10); if (name === "variant") continue; values.set(name, this.resolve(node[k], ctx)); }
    const ctx2 = { ...ctx, compScopes: [...ctx.compScopes, { providerId: comp.id, values, component: comp }] };
    if ((node.children ?? []).length) this.stats.warnings.push("instance children (slots/overrides) not rendered on " + (node.name || comp.name));
    const instW = node.width !== undefined ? this.resolve(node.width, ctx) : undefined;
    const instH = node.height !== undefined ? this.resolve(node.height, ctx) : undefined;
    const fillW = instW !== undefined && instW !== null && instW !== "auto" && instW !== "fit-content" && instW !== "min-content" && instW !== "max-content";
    const fillH = instH !== undefined && instH !== null && instH !== "auto" && instH !== "fit-content";
    const variantHtml = this.renderNode(variant, ctx2, { parentLayout: "none", parentNode: null, isVariantRoot: true, fillWidth: fillW, fillHeight: fillH });
    this.bump("rendered");
    return '<div class="n inst" data-id="' + escAttr(node.id) + '" data-type="ComponentInstanceNode"' + nameAttrs(node) + ' data-component="' + escAttr(compId) + '" data-component-name="' + escAttr(comp.name || display) + '" style="' + escAttr(style) + '">' + variantHtml + "</div>";
  }

  // ---- rich text ----
  defaultTextStyle(node) { return { ...this.presetFor(node.textStylePreset), ...pick(node, TEXT_KEYS), ...(node.tag ? { tag: node.tag } : {}), ...(node.textStylePreset ? { _presetId: node.textStylePreset } : {}) }; }
  renderRichText(node, ctx, pinfo) {
    if (node.codeOverride) this.bump("overrideNodes");
    const rawText = node.text;
    const resolvedText = this.resolve(rawText, ctx);
    const box = this.boxStyle(node, pinfo, ctx);
    const baseStyle = this.defaultTextStyle(node);
    const bound = rawText !== null && typeof rawText === "object";
    let inner = "";
    if (bound && Array.isArray(resolvedText)) inner = this.renderBlocks(resolvedText, baseStyle, ctx, node);
    else if (bound && typeof resolvedText === "string") inner = this.renderPlainText(resolvedText, baseStyle, ctx, node);
    else if (Array.isArray(node.children) && node.children.length) inner = this.renderBlocks(node.children, baseStyle, ctx, node);
    else { const txt = typeof resolvedText === "string" ? resolvedText : (typeof resolvedText === "number" ? String(resolvedText) : ""); inner = this.renderPlainText(txt, baseStyle, ctx, node); }
    const link = this.resolveLink(node, ctx);
    const tag = link ? "a" : "div";
    this.bump("rendered"); this.bump("byType.RichTextNode");
    return "<" + tag + ' class="n t-richtextnode rt' + (link ? " nl" : "") + (node.textStylePreset ? " tp-" + tpSlug(node.textStylePreset) : "") + '" data-id="' + escAttr(node.id) + '" data-type="RichTextNode"' + nameAttrs(node) + (link ? ' href="' + escAttr(link.href || "#") + '"' + (link.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : "") : "") + ' style="' + escAttr(box) + '">' + inner + "</" + tag + ">";
  }
  renderPlainText(text, baseStyle, ctx, node) {
    const st = this.textStyleCss(baseStyle);
    const tag = HTML_TAGS.has(String(baseStyle.tag || "p").toLowerCase()) ? String(baseStyle.tag || "p").toLowerCase() : "p";
    const parts = String(text ?? "").split(/\n{2,}/).map(s => s.replace(/\n/g, "<br>")).filter(s => s.length);
    if (!parts.length) return "";
    const tp = baseStyle._presetId ? ' class="tp-' + tpSlug(baseStyle._presetId) + '"' : "";
    return parts.map(p => "<" + tag + tp + ' style="margin:0;' + escAttr(st) + '">' + esc(p) + "</" + tag + ">").join("");
  }
  renderBlocks(blocks, baseStyle, ctx, containerNode) {
    let html = ""; const count = blocks.length;
    for (let i = 0; i < count; i++) {
      const b = blocks[i]; if (!b) continue;
      const isLast = i === count - 1;
      const spacing = (styleObj) => { const ps = styleObj.paragraphSpacing !== undefined ? N(styleObj.paragraphSpacing) : 0; return "margin-top:0;margin-left:0;margin-right:0;" + (!isLast && ps ? "margin-bottom:" + ps + "px;" : ""); };
      if (b.type === "TextBlock") {
        const pid = b.textStylePreset ?? containerNode?.textStylePreset ?? baseStyle._presetId;
        const preset = this.presetFor(pid);
        const eff = { ...preset, ...baseStyle, ...pick(b, TEXT_KEYS), ...(pid ? { _presetId: pid } : {}) };
        const tag = HTML_TAGS.has(String(b.tag || eff.tag || "p").toLowerCase()) ? String(b.tag || eff.tag || "p").toLowerCase() : "p";
        let inner = ""; for (const r of b.children ?? []) inner += this.renderRun(r, eff, ctx, containerNode);
        html += "<" + tag + (pid ? ' class="tp-' + tpSlug(pid) + '"' : "") + ' style="' + escAttr(spacing(eff) + this.textStyleCss(eff)) + '">' + inner + "</" + tag + ">";
      } else if (b.type === "TextBulletList" || b.type === "TextNumberedList") {
        const pid = b.textStylePreset ?? containerNode?.textStylePreset ?? baseStyle._presetId;
        const preset = this.presetFor(pid);
        const eff = { ...preset, ...baseStyle, ...pick(b, TEXT_KEYS), ...(pid ? { _presetId: pid } : {}) };
        const tag = b.type === "TextBulletList" ? "ul" : "ol";
        let inner = ""; for (const li of b.children ?? []) inner += this.renderListBlock(li, eff, ctx, containerNode);
        html += "<" + tag + (pid ? ' class="tp-' + tpSlug(pid) + '"' : "") + ' style="' + escAttr(spacing(eff) + "padding-left:1.4em;" + this.textStyleCss(eff)) + '">' + inner + "</" + tag + ">";
      } else if (b.type === "TextBlockquote") {
        let inner = ""; for (const c of b.children ?? []) inner += this.renderBlocks([c], baseStyle, ctx, containerNode);
        html += '<blockquote style="margin:0;padding-left:1em;border-left:2px solid currentColor">' + inner + "</blockquote>";
      } else if (b.type === "TextLineBreak") html += "<br>";
      else html += this.renderRun(b, baseStyle, ctx, containerNode);
    }
    return html;
  }
  renderListBlock(li, baseEff, ctx, containerNode) {
    if (!li) return "";
    if (li.type === "TextListItem") {
      let inner = "";
      for (const c of li.children ?? []) { if (c.type === "TextBlock") inner += this.renderBlocks([c], { ...baseEff, ...pick(li, TEXT_KEYS) }, ctx, containerNode); else inner += this.renderBlocks([c], baseEff, ctx, containerNode); }
      return "<li>" + inner + "</li>";
    }
    return this.renderBlocks([li], baseEff, ctx, containerNode);
  }
  renderRun(r, eff, ctx, containerNode) {
    if (!r) return "";
    if (r.type === "TextLineBreak") return "<br>";
    if (r.type !== "TextRun") return this.renderBlocks([r], eff, ctx, containerNode);
    const style = { ...eff, ...pick(r, TEXT_KEYS) };
    // Framer bakes the preset's desktop values into runs/blocks; drop values identical to the preset default so
    // the responsive .tp-<preset> media-query overrides (and normal inheritance) apply on tablet/phone.
    if (style._presetId) {
      const pnode = this.presets.get(style._presetId);
      const pbase = pnode && pnode.breakpoint && pnode.breakpoint.default ? pnode.breakpoint.default : null;
      const pflat = this.presetFor(style._presetId);
      for (const k of ["fontSize", "letterSpacing", "lineHeight"]) {
        const ref = pbase && pbase[k] !== undefined ? pbase[k] : pflat[k];
        if (ref !== undefined && style[k] !== undefined && String(style[k]) === String(ref)) delete style[k];
      }
    }
    const css = this.textStyleCss(style);
    let text = r.text !== undefined ? r.text : "";
    if (isReference(text) || isTransformWrapper(text)) { const v = this.resolve(text, ctx); text = typeof v === "string" ? v : (v == null ? "" : String(v)); }
    let html = esc(String(text)).replace(/\n/g, "<br>");
    if (r.link) { const lk = this.resolveLink(r, ctx); if (lk) html = '<a class="rl" href="' + escAttr(lk.href || "#") + '"' + (lk.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : "") + ' style="color:inherit;text-decoration:underline;text-underline-offset:2px">' + html + "</a>"; }
    if (r.inlineCode) html = "<code>" + html + "</code>";
    if (!css) return html;
    return '<span style="' + escAttr(css) + '">' + html + "</span>";
  }

  // ---- icons / svg / paths ----
  renderIcon(node, ctx, pinfo) {
    const iconName = String(this.resolve(node.icon, ctx) ?? node.icon ?? "");
    const slug = slugifyIcon(iconName);
    const raw = ICON_CACHE[slug];
    let colorRaw = node["$control__P_DcoRcrY"] ?? node.fill ?? "#000"; if (colorRaw && typeof colorRaw === "object") colorRaw = this.resolve(colorRaw, ctx);
    const color = this.resolveColorString(String(colorRaw || "#000"), ctx);
    const sw = node["$control__JEeZYcamG"] !== undefined ? this.resolve(node["$control__JEeZYcamG"], ctx) : 2;
    const base = this.boxStyle(node, pinfo, ctx);
    const w = node.width && node.width !== "auto" ? node.width : (node.height && node.height !== "auto" ? node.height : "1em");
    const h = node.height && node.height !== "auto" ? node.height : w;
    let inner;
    if (raw) {
      let svg = raw.replace(/<!--[\s\S]*?-->/g, "").trim();
      svg = svg.replace(/\swidth="[^"]*"/, "").replace(/\sheight="[^"]*"/, "");
      svg = svg.replace(/\sstroke-width="[^"]*"/, ' stroke-width="' + escAttr(String(sw)) + '"');
      inner = svg.replace("<svg", '<svg style="width:100%;height:100%;display:block" aria-hidden="true"');
    } else { this.stats.iconsMissing.add(iconName); inner = '<span class="ic-missing" title="' + escAttr(iconName) + '"></span>'; }
    this.bump("rendered");
    return '<span class="n ic" data-id="' + escAttr(node.id) + '" data-type="IconNode"' + nameAttrs(node) + ' style="' + escAttr(base + ";display:inline-flex;align-items:center;justify-content:center;flex:none;vertical-align:middle;width:" + px(w) + ";height:" + px(h) + ";color:" + color) + '">' + inner + "</span>";
  }
  renderSvg(node, ctx, pinfo) {
    const base = this.boxStyle(node, pinfo, ctx);
    const svg = this.resolveColorString(String(node.svg ?? ""), ctx);
    this.bump("rendered");
    return '<span class="n svgw" data-id="' + escAttr(node.id) + '" data-type="SVGNode"' + nameAttrs(node) + ' style="' + escAttr(base + ";display:inline-flex;align-items:center;justify-content:center;flex:none") + '">' + svg + "</span>";
  }
  renderPath(node, ctx, pinfo) {
    const fillRaw = this.resolve(node.fill, ctx); const fillCss = typeof fillRaw === "string" ? this.resolveColorString(fillRaw, ctx) : "#000";
    const x = N(node.x, node.$rect?.x ?? 0), y = N(node.y, node.$rect?.y ?? 0);
    const w = node.width ?? (node.$rect ? node.$rect.width + "px" : "16px"), h = node.height ?? (node.$rect ? node.$rect.height + "px" : "16px");
    this.bump("rendered");
    return '<svg class="pathn" data-id="' + escAttr(node.id) + '" data-type="PathNode" style="position:absolute;left:' + x + "px;top:" + y + "px;width:" + w + ";height:" + h + ';overflow:visible;pointer-events:none" viewBox="' + x + " " + y + " " + N(w) + " " + N(h) + '"><path d="' + escAttr(node.d ?? "") + '" fill="' + escAttr(fillCss) + '"></path></svg>';
  }
  renderForm(node, ctx, pinfo) {
    const base = this.boxStyle(node, pinfo, ctx);
    const tcss = this.textStyleCss(pick(node, TEXT_KEYS));
    this.bump("rendered");
    const common = ' class="n t-form" data-id="' + escAttr(node.id) + '" data-type="' + escAttr(node.type) + '"' + nameAttrs(node) + ' style="' + escAttr(base + ";" + tcss + ";outline:none;appearance:none;-webkit-appearance:none;") + '"';
    if (node.type === "FormSelectNode") {
      let opts = '<option value="" disabled selected>' + esc(node.formInputPlaceholder || "Select…") + "</option>";
      for (const o of node.formSelectOptions ?? []) { if (!o || o.type !== "option") continue; opts += '<option value="' + escAttr(o.value ?? "") + '">' + esc(o.title ?? o.value ?? "") + "</option>"; }
      return "<select" + common + (node.formInputName ? ' name="' + escAttr(node.formInputName) + '"' : "") + (node.formInputRequired ? " required" : "") + ">" + opts + "</select>";
    }
    if (node.type === "FormPlainTextInputNode") {
      const allowed = new Set(["text","email","password","tel","number","url","date","time","search","file","checkbox","radio"]);
      let type = String(node.formTextInputType || "text"); if (!allowed.has(type)) type = "text";
      return "<input" + common + ' type="' + escAttr(type) + '"' + (node.formInputName ? ' name="' + escAttr(node.formInputName) + '"' : "") + (node.formInputPlaceholder ? ' placeholder="' + escAttr(node.formInputPlaceholder) + '"' : "") + (node.formInputRequired ? " required" : "") + ">";
    }
    return '<div class="n t-form" data-id="' + escAttr(node.id) + '" data-type="' + escAttr(node.type) + '" style="' + escAttr(base) + '"></div>';
  }

  // ---------------- pages ----------------
  pairBreakpoints(scopeNode) {
    const bps = Array.isArray(scopeNode.$breakpoints) && scopeNode.$breakpoints.length ? scopeNode.$breakpoints : null;
    const kids = scopeNode.children ?? [];
    const out = []; const used = new Set();
    if (bps) {
      for (const bp of bps) {
        let frame = kids.find(k => k.id === bp.id) || kids.find(k => !used.has(k.id) && (k.name === bp.name || (bp.mediaQueryRange && k.$mediaQuery && k.$mediaQuery.range === bp.mediaQueryRange)));
        if (!frame) frame = kids.find(k => !used.has(k.id));
        if (frame) used.add(frame.id);
        out.push({ name: bp.name || frame?.name || "bp", range: bp.mediaQueryRange || frame?.$mediaQuery?.range || "", frame: frame || null });
      }
    } else for (const k of kids) out.push({ name: k.name || k.$mediaQuery?.name || "Desktop", range: k.$mediaQuery?.range || "", frame: k });
    return out;
  }
  buildDefs() {
    const defs = [];
    for (const page of this.pages) {
      const route = page.path ?? "/"; const rt = parseRouteTemplate(route);
      if (rt && this.collections.has(rt.collectionId)) {
        const coll = this.collections.get(rt.collectionId);
        const slugDef = (coll.variables ?? []).find(v => v.type === "slug");
        for (const item of this.collectionItems(coll)) {
          let slug = slugDef ? item["$control__" + slugDef.id] : null; if (slug && typeof slug === "object") slug = null;
          slug = slug ? String(slug) : item.id;
          const itemRoute = route.replace(":" + rt.collectionId, encodeURIComponent(slug));
          defs.push({ kind: "detail", page, route: itemRoute, file: routeToFile(itemRoute), item, collectionId: rt.collectionId, collection: coll, title: page.name + " — " + slug });
        }
      } else defs.push({ kind: "page", page, route, file: routeToFile(route), title: page.name || route });
    }
    return defs;
  }
  renderPage(def) {
    const page = def.page;
    const rootPrefix = "../".repeat((def.file.match(/\//g) || []).length);
    const baseCtx = { compScopes: [], listScopes: [], repeatScopes: [], page: { file: def.file, rootPrefix }, detail: null, pageVars: { pageId: page.id, values: new Map((page.variables ?? []).map(v => [v.id, v.initialValue !== undefined ? v.initialValue : (v.optional ? undefined : null)])) } };
    if (def.kind === "detail") baseCtx.detail = { pageId: page.id, collectionId: def.collectionId, collection: def.collection, item: def.item, varDefs: this.collectionVarDefs(def.collection) };
    const pageBps = this.pairBreakpoints(page);
    const template = page.$layoutTemplateId ? this.layoutTemplates.get(page.$layoutTemplateId) : null;
    const tplBps = template ? this.pairBreakpoints(template) : [];
    const blocks = []; const rules = []; let bodyBg = "#ffffff";
    for (let i = 0; i < pageBps.length; i++) {
      const pb = pageBps[i]; if (!pb.frame) continue;
      const tb = tplBps.find(t => t.name === pb.name) || tplBps[i] || null;
      const cls = bpSlug(pb.name);
      const range = pb.range || (pb.frame.$mediaQuery && pb.frame.$mediaQuery.range) || "";
      let html;
      if (template && tb && tb.frame) {
        const tplValues = new Map();
        for (const v of template.variables ?? []) tplValues.set(v.id, template["$control__" + v.id] !== undefined ? template["$control__" + v.id] : v.initialValue);
        for (const k of Object.keys(template)) if (k.startsWith("$control__")) tplValues.set(k.slice(10), template[k]);
        for (const k of Object.keys(pb.frame)) if (k.startsWith("$control__")) tplValues.set(k.slice(10), pb.frame[k]);
        for (const k of Object.keys(page)) if (k.startsWith("$control__")) tplValues.set(k.slice(10), page[k]);
        const ctxTpl = { ...baseCtx, compScopes: [...baseCtx.compScopes, { providerId: template.id, values: tplValues, component: template }] };
        const pageHtml = this.renderNode(pb.frame, ctxTpl, { parentLayout: "vertical", parentNode: null, root: true, pageRootOverride: true });
        this.placeholderStack.push(pageHtml);
        html = this.renderNode(tb.frame, ctxTpl, { parentLayout: "none", parentNode: null, root: true, templateRoot: true });
        this.placeholderStack.pop();
      } else html = this.renderNode(pb.frame, baseCtx, { parentLayout: "none", parentNode: null, root: true });
      blocks.push('<div class="bp bp-' + cls + '" data-breakpoint="' + escAttr(pb.name) + '">' + html + "</div>");
      rules.push(range ? "@media " + range + " { .bp-" + cls + " { display:flex !important; } }" : ".bp-" + cls + " { display:flex !important; }");
      if (i === 0) { const f = this.resolve(pb.frame.fill, baseCtx); if (typeof f === "string" && !/asset-reference|gradient|var\(/i.test(f)) bodyBg = this.resolveColorString(f, baseCtx); }
    }
    let title = def.title || page.name || "Page";
    const metaTitle = page.metadata?.title;
    if (typeof metaTitle === "string") { let t = metaTitle; if (baseCtx.detail) t = interpolateTemplate(t, baseCtx.detail.collection, baseCtx.detail.item); if (t.trim()) title = t; }
    let metaDesc = page.metadata?.description;
    if (typeof metaDesc === "string" && metaDesc) { if (baseCtx.detail) metaDesc = interpolateTemplate(metaDesc, baseCtx.detail.collection, baseCtx.detail.item); }
    const doc = "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>" + esc(title) + "</title>\n" + (typeof metaDesc === "string" && metaDesc ? '<meta name="description" content="' + escAttr(metaDesc) + '">\n' : "") + '<link rel="stylesheet" href="' + rootPrefix + 'styles.css">\n<link rel="stylesheet" href="' + rootPrefix + 'fonts.css">\n<style>\n.bp{display:none}\n' + rules.join("\n") + "\n</style>\n</head>\n<body class=\"rebuild-page\" data-route=\"" + escAttr(def.route) + "\" data-page=\"" + escAttr(page.name || "") + "\" style=\"background:" + escAttr(bodyBg) + "\">\n" + blocks.join("\n") + "\n<script src=\"" + rootPrefix + "inspect.js\" defer></script>\n" + (this.hasCodeBundle ? '<script defer src="' + rootPrefix + 'code-bundle.js"></script>\n' : "") + "</body>\n</html>\n";
    return doc;
  }
  buildFontsCss() {
    const lines = [];
    for (const [fam, weights] of [...this.fontLinks.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      const ws = [...weights].filter(x => typeof x === "number").sort((a, b) => a - b);
      const famEnc = encodeURIComponent(fam).replace(/%20/g, "+");
      const url = ws.length ? "https://fonts.googleapis.com/css2?family=" + famEnc + ":wght@" + ws.join(";") + "&display=swap" : "https://fonts.googleapis.com/css2?family=" + famEnc + "&display=swap";
      lines.push('@import url("' + url + '");');
    }
    return lines.join("\n") + "\n";
  }

  // Responsive text-style presets: TextStylePresetNode.breakpoint holds per-breakpoint overrides
  // (default = desktop, medium = tablet range, small = phone range). Emit media-query overrides for
  // the generated .tp-<presetId> classes so inline desktop sizes are corrected on smaller viewports.
  buildPresetCss() {
    const ranges = new Set();
    for (const page of this.pages) {
      const bps = Array.isArray(page.$breakpoints) && page.$breakpoints.length ? page.$breakpoints : null;
      if (bps) for (const bp of bps) if (bp.mediaQueryRange) ranges.add(bp.mediaQueryRange);
      for (const c of page.children ?? []) if (c.$mediaQuery?.range) ranges.add(c.$mediaQuery.range);
    }
    const all = [...ranges];
    let mqMedium = all.find(r => /min-width/.test(r) && /max-width/.test(r)) || "(min-width:810px) and (max-width:1199.98px)";
    let mqSmall = all.find(r => /max-width/.test(r) && !/min-width/.test(r)) || "(max-width:809.98px)";
    const out = [];
    const cssVal = (k, v) => { if (typeof v === "number") return k === "fontSize" ? v + "px" : String(v); return String(v); };
    for (const [id, p] of this.presets) {
      const bp = p && p.breakpoint; if (!bp) continue;
      const base = bp.default || {};
      const cls = ".tp-" + tpSlug(id);
      for (const [key, mq] of [["medium", mqMedium], ["small", mqSmall]]) {
        const v = bp[key]; if (!v) continue;
        const d = [];
        if (v.fontSize !== undefined && String(v.fontSize) !== String(base.fontSize)) d.push("font-size:" + cssVal("fontSize", v.fontSize) + " !important");
        if (v.letterSpacing !== undefined && String(v.letterSpacing) !== String(base.letterSpacing)) d.push("letter-spacing:" + cssVal("letterSpacing", v.letterSpacing) + " !important");
        if (v.lineHeight !== undefined && String(v.lineHeight) !== String(base.lineHeight)) d.push("line-height:" + cssVal("lineHeight", v.lineHeight) + " !important");
        if (d.length) out.push("@media " + mq + " { " + cls + " { " + d.join("; ") + " } }");
      }
    }
    return out.join("\n");
  }
  build() {
    fs.mkdirSync(this.siteDir, { recursive: true });
    const assetsOut = path.join(this.siteDir, "assets"); fs.mkdirSync(assetsOut, { recursive: true });
    if (this.archiveAssetsDir && fs.existsSync(this.archiveAssetsDir)) {
      for (const f of fs.readdirSync(this.archiveAssetsDir)) {
        const src = path.join(this.archiveAssetsDir, f), dst = path.join(assetsOut, f);
        try { if (!fs.existsSync(dst)) fs.linkSync(src, dst); } catch { try { fs.copyFileSync(src, dst); } catch {} }
      }
    }
    this.defs = this.buildDefs();
    this.urlMap = new Map();
    for (const d of this.defs) this.urlMap.set(normalizeRoute(d.route), d.file);
    this.hasCodeBundle = fs.existsSync(path.join(this.siteDir, "code-bundle.js"));
    const pageSummaries = [];
    for (const def of this.defs) {
      const html = this.renderPage(def);
      const outPath = path.join(this.siteDir, def.file); fs.mkdirSync(path.dirname(outPath), { recursive: true }); fs.writeFileSync(outPath, html, "utf8");
      pageSummaries.push({ route: def.route, file: def.file, page: def.page.name, kind: def.kind, title: def.title, bytes: Buffer.byteLength(html, "utf8") });
    }
    const presetCss = this.buildPresetCss();
    fs.writeFileSync(path.join(this.siteDir, "styles.css"), BASE_CSS + "\n/* responsive text style presets */\n" + presetCss + "\n", "utf8");
    fs.writeFileSync(path.join(this.siteDir, "fonts.css"), this.buildFontsCss(), "utf8");
    fs.writeFileSync(path.join(this.siteDir, "inspect.js"), INSPECT_JS_TEXT, "utf8");
    this.pagesSummary = pageSummaries;
    return { pages: pageSummaries };
  }
}

const BASE_CSS = [
  "*,*::before,*::after{box-sizing:border-box}",
  "html,body{margin:0;padding:0}",
  "body{min-height:100vh;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}",
  "p,h1,h2,h3,h4,h5,h6,ul,ol,li,blockquote,figure{margin:0;padding:0}",
  "a.nl{color:inherit;text-decoration:none;cursor:pointer}",
  "a.nl *{cursor:pointer}",
  "img,svg{display:block;max-width:100%}",
  "input,select,textarea,button{font:inherit;color:inherit}",
  ".bp{display:none;justify-content:center;align-items:flex-start;width:100%}",
  ".rt{word-break:break-word}",
  ".rt p,.rt h1,.rt h2,.rt h3,.rt h4,.rt h5,.rt h6{max-width:100%}",
  ".rt code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.92em;background:rgba(127,127,127,.12);padding:.1em .3em;border-radius:4px}",
  ".ic svg{overflow:visible}",
  ".ic-missing{display:inline-block;width:100%;height:100%;min-width:8px;min-height:8px;border:1.5px dashed currentColor;border-radius:3px;opacity:.6}",
  ".cc{position:relative}",
  ".cc-fallback{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:24px;min-height:24px;width:100%;height:100%;padding:4px 6px;border:1px dashed rgba(120,120,120,.55);background:repeating-linear-gradient(135deg,rgba(127,127,127,.07) 0 6px,rgba(127,127,127,.02) 6px 12px);color:#555;font:11px/1.25 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-align:center;overflow:hidden;pointer-events:none}",
  ".cc-fallback b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}",
  ".cc-fallback span{opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}",
  ".cc-live>.cc-fallback{display:none}",
  ".cc-live{overflow:visible}",
  ".cc-ext-yt{position:relative;cursor:pointer}",
  ".cc-ext-yt .yt-thumb{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}",
  ".cc-ext-yt .yt-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:68px;height:48px;border-radius:12px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 10px rgba(0,0,0,.35)}",
  ".cc-ext-yt iframe{position:absolute;inset:0;width:100%;height:100%;border:0}",
  ".cc-ext-video{overflow:hidden;background:linear-gradient(135deg,#1b2436 0%,#0b0f17 55%,#18202f 100%)}",
  ".cc-ext-video .cc-video-badge{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.14);color:rgba(255,255,255,.85);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(2px)}",
  ".cc-ext-locale{align-items:center;gap:6px;white-space:nowrap}",
  ".cc-ext-locale svg{flex:none}",
  ".cc-ext-embed>iframe{width:100%;height:100%;border:0;display:block}",
  ".node-error{outline:2px solid #e11;min-width:12px;min-height:12px}",
  ".fx-hl{outline:2px solid #2f6bff !important;outline-offset:1px}",
  "#fx-inspect{position:fixed;left:12px;bottom:12px;z-index:2147483647;max-width:min(520px,90vw);background:#111;color:#eee;font:12px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;padding:10px 12px;border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.35);white-space:pre-wrap;word-break:break-word;display:none;border:1px solid #333}",
  "#fx-inspect b{color:#9ecbff}",
  "#fx-inspect .hint{opacity:.6}",
].join("\n") + "\n";

function main() {
  const [, , archiveDir, outDir, assetsDir] = process.argv;
  if (!archiveDir || !outDir) { console.error("usage: node framer-rebuild.mjs <archiveProjectDir> <outProjectDir> [archiveAssetsDir]"); process.exit(1); }
  const r = new Rebuilder(path.resolve(archiveDir), path.resolve(outDir), assetsDir ? path.resolve(assetsDir) : null);
  const res = r.build();
  const report = {
    project: r.meta.project, builtAt: new Date().toISOString(), pages: res.pages,
    counts: r.meta.counts,
    stats: { ...r.stats, warnings: [...new Set(r.stats.warnings)], missingComponents: [...new Set(r.stats.missingComponents)], unresolvedTokens: [...r.stats.unresolvedTokens], unknownTransforms: [...r.stats.unknownTransforms], iconsMissing: [...r.stats.iconsMissing] },
    unresolvedRefs: [...r.unresolvedLog.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40),
    fonts: Object.fromEntries([...r.fontLinks.entries()].map(([k, v]) => [k, [...v]])),
    siteDir: r.siteDir,
  };
  fs.writeFileSync(path.join(path.resolve(outDir), "rebuild-report.json"), JSON.stringify(report, null, 2), "utf8");
  console.log(JSON.stringify({ project: r.meta.project.title, pages: res.pages.length, stats: { rendered: report.stats.rendered, visited: report.stats.visited, errors: report.stats.errors.length, warnings: report.stats.warnings.slice(0, 5), unresolvedRefs: report.stats.unresolvedRefs, unresolvedTokens: report.stats.unresolvedTokens.length, unknownTransforms: report.stats.unknownTransforms, iconsMissing: report.stats.iconsMissing } }, null, 1));
}
main();