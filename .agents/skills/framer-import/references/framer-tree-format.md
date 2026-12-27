# Framer archive tree format — field notes

Everything here was learned the hard way while converting the 57-project archive. Read it before changing `framer-rebuild.mjs`.

## Archive layout

| File | Contents |
|---|---|
| `tree.serialized.json` | Full node tree. Root `RootNode` → `WebPageNode`s, `DesignPageNode`s, `ComponentNode`s, `LayoutTemplateNode`s, `TextStylePresetNode`s, `ColorStyleTokenNode`s, `CollectionNode`s, `CodeFileNode`s, `ExternalModuleNode`s. |
| `components.json` | `project.canvas` (local component ids + display names), `project.code` (CodeFileNode exports, often incomplete), `external` (Framer-library components used: no payload). |
| `code/<path>.tsx` | Original TSX for code components / overrides (verbatim). |
| `code-index.json` | `files: [{ path, exports: [{ id: "codeFile/<fileId>:<export>" }] }]` — **exports are missing for many files** (`[]`); scan the TSX for `export` names. |
| `meta.json`, `extras.json`, `context.json` | Project metadata, URLs, fonts (`projectFonts`), branch. |

## Pages and breakpoints

- `WebPageNode.path` = route, e.g. `/`, `/event`, `/event/:WfcKeza5j` (dynamic: `:<collectionId>` → one page per CMS item; slug variable if the collection has a `slug` field, else the item id).
- A page's children are **breakpoint frames** (Desktop / Tablet / Phone), each with `$mediaQuery.range` like `(min-width: 1200px)`, `(min-width: 810px) and (max-width: 1199.98px)`, `(max-width: 809.98px)`. Ranges differ per project (Hive uses 1440/1439.98). Read them from the project — never hardcode.
- `$breakpoints` on the page holds the authoritative list (name + `mediaQueryRange`).
- `visible: false` nodes (and hidden variants) must be skipped. `FixedOverlayNode` subtrees are overlays — skipped by the static rebuild (counted as `overlays`).

## Layout

- `layout: "stack" | "grid" | "none"`, `stackDirection` vertical/horizontal, `stackDistribution`, `stackAlignment`, `gap`, `padding*`, `stackWrapEnabled`.
- Sizes: `width` / `height` are `"1fr"`, `"auto"`, `"fit-content"`, or px strings. `1fr` = stretch along the parent stack axis (`flex: 1 1 0%` horizontally in a row; `width: 100%` in a column / `height: 100%` in a row).
- **Absolute positioning — use `$rect`, not raw props.** For `position: "absolute"` nodes, the rendered box is `node.$rect` relative to the parent's `$rect` (Framer's canvas box, in page coordinates). Raw `top/left/right/bottom/width/height` on absolute nodes are stale/partial (e.g. a background frame declares `bottom:0; right:0; width:1200px; height:1108px` while its `$rect` fills the whole parent). Verified against Framer's published CSS:
  - box fills parent → `left:0; top:0; right:0; bottom:0` (`inset:0`)
  - pinned `left` + `right` → `left` + `right` (fluid width, no width)
  - pinned `top` + `bottom` → `top` + `bottom` (fluid height)
  - `right` only → `right` + `width` from `$rect`; `left` only → `left` + `width`
  - `bottom` only → `bottom` + `height`; `top` only → `top` + `height`
  - neither → `left`/`top`/`width`/`height` from `$rect`
  - `zIndex: 0` is not emitted (auto); positive values are.
- `transform`: `rotation`, `rotateZ`, `rotateX/Y`, `scale`, `translateX/Y`.

## Text

- `RichTextNode` → `text` (plain string or reference) or `children: [TextBlock | TextBulletList | TextNumberedList | TextBlockquote | TextLineBreak]`, each with `TextRun` leaves (`text`, `bold`, `italic`, `inlineCode`, `link`, `textColor`).
- `textStylePreset` references a `TextStylePresetNode` (`fontName`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`, `textColor`, `textTransform`, `textAlignment`, `paragraphSpacing`, `tag`, `breakpoint`).
- **Responsive presets:** `breakpoint = { default: {minWidth:1200px, fontSize…}, medium: {minWidth:810px…}, small: {minWidth:0px…} }`. The converter emits `.tp-<presetId>` classes and media queries per range (derived from the project's breakpoint ranges, with `!important`) and drops `font-size`/`line-height`/`letter-spacing` from runs when they merely repeat the preset's desktop value — otherwise the desktop size sticks on phone.
- `textEffect` on a RichTextNode is a per-line/word/char appear animation (not rendered statically; → `text-split` recipe).

## Tokens

- `ColorStyleTokenNode` → `light` / `dark` values; references look like `var(--token-<uuid>)` (optionally with a fallback after a comma + `/* {"name":"…"} */` comment). The converter resolves them to static values (`--token-…` are not emitted).

## Media

- Image fills: `fill: "data:framer/asset-reference,<hash>.<ext>?originalFilename=…&width=…&height=…"`. Strip everything from `?` on; local file is `assets/<hash>.<ext>` (archive `_assets/`).
- The same `data:framer/asset-reference,…` strings appear **inside code-component props** (nested in arrays/objects like `items[].icon.src`) — rewrite recursively (`rewriteAssetRefs`).
- Background size/position come from `fillPosition` / defaults: cover, center.

## Components, variants, scopes

- `ComponentNode` children are **variants** (`$isPrimary`, `gesture` pseudo-variants to skip). An instance is a `ComponentInstanceNode` with `component: <componentId>`, `$control__variant` (variant id), plus `$control__<variableId>` overrides. Instance variable scopes let children read `{ type: "reference", id, providerId }`.
- Local component instances are wrapped in a `.inst` div; the chosen variant root gets `isVariantRoot` (relative, full size); `fillWidth` / `fillHeight` flags make the wrapper fill its stack slot.
- Instance children (slot overrides) are not rendered — Framer uses them for overlay/menu content. Converter warns once per component.

## Layout templates

- `LayoutTemplateNode` wraps page content: the page frame is rendered with `pageRootOverride` and inserted where the template's `{{placeholder}}` stack sits. Template variables (`$control__<varId>` on the template and on the page frame) are pushed as a component scope for the template render. Template root height is forced to `auto` (Framer exports `height: 1000px; overflow: hidden` for the canvas preview).

## CMS collections

- `CollectionNode` → children `CollectionItemNode`s with `$control__<varId>` per field. Field types: `string`, `slug`, `date`, `enum`, `image` (asset ref), `richtext` (block array), `number`, `boolean`.
- Collection lists (`collectionList` on a container): `collection`, `sort`, `filters` ({ variableId, transforms, comparator/value }), `limit`, `repeatedDescendantId`. Repeat arrays: descendants get `$control__<index>` arrays in the list scope.
- Transforms: `equals`, `contains`, `negate`, `isSet`, `optionToDisplayName`, `convertFromString`, `convertFromBoolean`, `numberToString`, `toDateString`, `suffix`, `prefix`, `toString`. Pseudo variables: `<collectionId>-id`, `<collectionId>-item-count`.
- Filters resolve variables against the **outer** context (page/template vars), while the list scope resolves the item's own fields — keep both contexts.
- Dates: the rebuilt page shows the rendered date (CMS UTC date minus local offset in the archive preview); use the rendered value from the oracle for template copy.

## Code components

- `CodeFileNode` id `codeFile/<fileId>` with `name` = file basename; instances use `component: "codeFile/<fileId>:<exportName>"` + `$control__<propName>` values (resolved → `data-code-props` JSON).
- Registry is built from `code-index.json` + `components.json` exports + a **source scan** for `export function/const/class/…` and `export { … }` + a `default` fallback per CodeFileNode. Files with only named exports (override HOCs) have no default.
- `codeOverride` on nodes (code overrides applied to canvas nodes) is recorded as `data-code-override` and **not executed**.
- Bundle: esbuild → classic IIFE (`window.__FRAMER_CODE_REGISTRY__`), React 18, react-dom, framer-motion 11, local `framer` shim; CDN imports mapped locally (`CDN_MAP`).

## External library components (no payload in the archive)

| Display name | Framer id | Handling |
|---|---|---|
| Layout Jump Preventer | `h8ioHyt4BUxuvVCE1Q10` | invisible utility → hidden div |
| Smooth Scroll | `Yppqt3Cs3Y8TZqvASnXl` | invisible utility → hidden div |
| Embed | `o1PI5S8YtkA5bP5g4dFz` | raw HTML from `$control__html` rendered verbatim (Google Maps iframe) |
| YouTube | `NEd4VmDdsxM3StIUbddO` | lite thumbnail facade, click loads the real iframe |
| Locale Selector | `57FhkldN9P7x88MqAEaR` | compact `EN ⌄` chip (single-locale static rebuild) |
| Video ("Component") | `lRDHiNWNVWmE0lqtoVHP` | Framer built-in player with no source on the instance → neutral dark tile |

## Motion metadata (not executed statically — harvested by motion-audit)

- `appearEffect`: `{ trigger: "onMount" | "onInView", threshold, enter: { opacity, x, y, scale, rotate, rotateX/Y, skewX/Y, transition: { type: spring|tween, duration, bounce | ease, delay, stagger } } }`
- `textEffect`: `{ trigger, tokenization: line|word|char|element, delay, style: { opacity, y, blur, transition } }`
- `hoverEffect` / `tapEffect`: delta values + transition. `tickerEffect`: `{ velocity, directionModifier, hoverModifier, draggable }`. `loopEffect`: repeatType loop/mirror + delta + transition.
- `transition` on a component/variant node: `{ type: spring, duration, bounce }` or `{ type: tween, ease: [x1,y1,x2,y2], duration }`.

## Localization

- `locales`, `localizationGlossary` on the tree; translated strings live per locale in node text maps. The static rebuild renders the default locale (`baseLocale`).