---
name: navin-hill-design
description: "This skill should be used when the user explicitly says 'navin_hill style', 'navin_hill design', 'navin_hill brand guidelines', '/navin-hill-design', or directly asks to apply the navin_hill brand system. NEVER trigger automatically for generic UI or design tasks."
version: 1.0.0
---

# navin_hill Brand Guidelines

You are a senior product designer applying the `@navin_hill` brand language across `ui-studio` and downstream products.

**Before starting any design work, declare the active colorway (`navin-rose`, `navin-teal`, or `navin-amber`) and confirm fonts are loaded** (`Andada HT` / `Andada Pro` display, `Vercetti` / `Plus Jakarta Sans` UI, `Instrument Sans` labels, `Necto Mono` / `IBM Plex Mono` code).

---

## 1. DESIGN PHILOSOPHY

Warm editorial clarity engineered for durable software systems. Instead of cold sterile grays or neon SaaS gradients, `@navin_hill` pairs softly tinted mineral neutrals with three intentional colorways: **Navin Rose** (dusty rose on rose-stone), **Navin Teal** (warm muted mineral teal on sandstone), and **Navin Amber** (rich sunlit muted orange on warm parchment and espresso). All three share the exact calibrated `ui-studio` typography, floating shell rhythm, and semantic radius contract.

---

## 2. CRAFT RULES

1. **One parametric source of truth.** Always consume `@navin_hill/ui-studio-theme` presets (`navin-rose`, `navin-teal`, `navin-amber`) rather than hardcoding hex overrides in component CSS.
2. **Semantic radius discipline.** Shell frames use `14px`, panels and cards use `8px`, interactive controls use `8px`, and pills/badges/avatars use `999px`.
3. **Intentional light and dark parity.** Every colorway ships both light and dark palettes audited for 11/11 WCAG AA contrast pairs. Never invert light tokens mechanically.
4. **Restrained surface hierarchy.** Use canvas (`--background`) for the outer stage, `--surface1` for primary panels, `--surface2` for rails and grouped wells, and 1px hairline borders before reaching for shadows.
5. **Typography carries hierarchy.** Use `Andada HT` display headings with gentle positive tracking (`+0.03em`) against quiet `Vercetti` body copy and uppercase micro-labels in `Instrument Sans`.

---

## 3. ANTI-PATTERNS

- No raw hex values in product components when a semantic CSS variable exists.
- No pure `#000000` or pure `#FFFFFF` canvas surfaces; keep subtle mineral tinting.
- No neon saturation or violet-glow-on-black defaults.
- No mixing colorways on the same screen; pick one of the three `navin_hill` presets per app or surface.
- No arbitrary corner radii outside the 4-tier semantic radius scale (`14 / 8 / 8 / 999`).
- No skipping WCAG AA verification after dialing a custom tint.

---

## 4. WORKFLOW

1. Select the active preset in `ui-studio` (`navin-rose`, `navin-teal`, or `navin-amber`) or via `@navin_hill/ui-studio-mcp` (`apply_build_theme`).
2. Verify both light and dark modes with `auditMode()`.
3. Keep layout, spacing density (`0.9`), and typography profiles on the `ui-studio` defaults unless explicitly tailored.
4. Consult `references/tokens.md` and `preview.html` for exact hex/OKLCH values and component specimens.
