# navin_hill Brand Tokens

All three `navin_hill` presets live in `@navin_hill/ui-studio-theme` under the `navin_hill` preset group and share the calibrated default typography, semantic radii, and floating shell geometry.

## 1. COLORWAYS (LIGHT + DARK)

### Navin Rose (`navin-rose`)
Warm rose-blush alabaster and velvety plum-charcoal neutrals paired with a refined dusty rose accent.

| Token | Light | Dark | Role |
|-------|-------|------|------|
| `--background` | `#FAF6F6` | `#141012` | Canvas / shell |
| `--surface1` | `#F4EEEE` | `#1D171A` | Primary panels and cards |
| `--surface2` | `#E9DFDF` | `#281F22` | Navigation rails and grouped surfaces |
| `--border` | `#E9DFDF` | `#281F22` | Hairline seams and card dividers |
| `--text1` | `#1D171A` | `#FAF6F6` | Primary text |
| `--text2` | `#5A4B4E` | `#A89698` | Secondary text |
| `--accent` | `#A94B63` | `#DF839A` | Primary interactive accent |
| `--secondary` | `#ECDCE0` | `#3A282E` | Subtle rose-tinted secondary surface |

### Navin Teal (`navin-teal`)
Warm sandstone and charcoal-slate neutrals paired with a calm, warm muted mineral teal accent.

| Token | Light | Dark | Role |
|-------|-------|------|------|
| `--background` | `#F7F6F2` | `#111515` | Canvas / shell |
| `--surface1` | `#F0EEE8` | `#181E1E` | Primary panels and cards |
| `--surface2` | `#E4E0D8` | `#222929` | Navigation rails and grouped surfaces |
| `--border` | `#E4E0D8` | `#222929` | Hairline seams and card dividers |
| `--text1` | `#181E1E` | `#F7F6F2` | Primary text |
| `--text2` | `#53544F` | `#9E9A90` | Secondary text |
| `--accent` | `#2E6D6E` | `#63A5A3` | Primary interactive accent |
| `--secondary` | `#DFEAE8` | `#233535` | Subtle muted teal secondary surface |

### Navin Amber (`navin-amber`)
Warm parchment and deep espresso neutrals paired with a rich, bright-yet-muted burnt orange accent.

| Token | Light | Dark | Role |
|-------|-------|------|------|
| `--background` | `#FBF7F2` | `#15110E` | Canvas / shell |
| `--surface1` | `#F5EEE6` | `#1F1915` | Primary panels and cards |
| `--surface2` | `#EAE0D4` | `#2A221C` | Navigation rails and grouped surfaces |
| `--border` | `#EAE0D4` | `#2A221C` | Hairline seams and card dividers |
| `--text1` | `#1F1915` | `#FBF7F2` | Primary text |
| `--text2` | `#5B4E42` | `#AA9885` | Secondary text |
| `--accent` | `#C85F24` | `#E88B4F` | Primary interactive accent |
| `--secondary` | `#F2E2D4` | `#3A281E` | Subtle warm amber secondary surface |

## 2. TYPOGRAPHY (SHARED STUDIO DEFAULTS)

| Role | Studio Font ID | Web Fallback | Calibration |
|------|----------------|--------------|-------------|
| Display | `andada-ht` | `Andada Pro`, Georgia, serif | Tracking `+0.03em` |
| UI / Body | `vercetti` | `Plus Jakarta Sans`, system-ui, sans-serif | Size adjust `-0.12` |
| Label | `instrument-sans` | `Instrument Sans`, system-ui, sans-serif | Weight `-35`, tracking `-0.065em` |
| Mono | `necto-mono` | `IBM Plex Mono`, ui-monospace, monospace | Size `-0.02`, weight `+80` |

## 3. SEMANTIC RADII AND SHELL DEFAULTS

| Tier | Token | Value | Use |
|------|-------|-------|-----|
| Shell | `--ui-radius-shell` | `14px` | Outer frame and floating shell regions |
| Panel | `--ui-radius-panel` | `8px` | Cards, panels, dialogs |
| Control | `--ui-radius-control` | `8px` | Buttons, inputs, selects |
| Pill | `--ui-radius-pill` | `999px` | Badges, chips, avatars, switches |
