# hue (`@navin_hill/ui-studio`)

Design language, brand guidelines, and OKLCH theme generator owned by `@navin_hill` for `ui-studio` (adapted from MIT-licensed [dominikmartn/hue](https://github.com/dominikmartn/hue)).

`hue` learns any brand from a URL, brand name, local codebase, screenshot, or brief and turns it into:
1. A portable design-language skill (`design-model.yaml`, `SKILL.md`, `references/{tokens,components,platform-mapping}.md`)
2. Standalone visual proofs (`preview.html`, `component-library.html`, `landing-page.html`, `app-screen.html`)
3. Validated `@navin_hill/ui-studio-theme` OKLCH presets ready for the Studio Workbench, Branding Builder, and `@navin_hill/ui-studio-mcp`

## Agent Compatibility

`hue` is agent-agnostic and defaults to standard `.agents/skills/` discovery:

- **Project-scoped (default in `ui-studio`):** `.agents/skills/hue/`
- **User-global (Antigravity / Codex / standard agents):** `~/.agents/skills/hue/`
- **Claude Code (optional):** `~/.claude/skills/hue/`

## Usage

Ask your agent:
- "pull the branding from linear.app into a ui-studio theme preset"
- "create a design skill from stripe.com"
- "generate our navin_hill brand guidelines sheet"
- "remix my design skill to be warmer"

## Scripts

### Validate a generated skill or brand model
```sh
node .agents/skills/hue/scripts/validate.mjs <path-to-skill-or-example-folder>
```
Checks YAML syntax, orphan CSS selectors, undefined `var(--token)` usages, unresolved placeholders, em-dashes, frontmatter contract, WCAG contrast, and AI-default display fonts.

### Convert `design-model.yaml` brand models into `ui-studio` OKLCH presets
```sh
node .agents/skills/hue/scripts/hue-to-preset.mjs --sync
node packages/theme/scripts/build-preset-data.mjs
pnpm --filter @navin_hill/ui-studio-theme test
```
Reads `design-model.yaml` files containing a `ui_studio:` export block under `.agents/skills/hue/examples/`, resolves their semantic light/dark color tokens into gamut-safe OKLCH `ModeColors`, maps fonts to `@navin_hill/ui-studio-theme`'s font registry (or preserves default layout/typography when `inherit_defaults: true`), audits WCAG AA contrast via `auditMode()` + `fixContrast()`, and writes `packages/theme/scripts/sources/hue-presets.json`.

## License

MIT. Originally created by [@dominikmartn](https://github.com/dominikmartn/hue); extended and maintained by [@navin_hill](https://github.com/navinhill/ui-studio).
