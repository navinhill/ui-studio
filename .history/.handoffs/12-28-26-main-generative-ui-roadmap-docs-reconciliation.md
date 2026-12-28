# 2026-12-28 — Generative-UI Full Roadmap, Doc Reconciliation & Swarm Handoff

## TL;DR

Wrote the **full** generative-UI roadmap (`_ops/roadmaps/agent-generative-ui-roadmap.md`) from the entire session plan — not only A and B: honest assessment, separation principle, **A items** (3 formats IN), **B items** (2 stream translators), **C items** (3 OUT), 4-plane boundary, package structure, 14-vendor disposition, reference notes, execution lanes. Reconciled stale docs to `package.json`. Defined 7 non-overlapping swarm lanes.

## Commits

| Commit | Summary |
| --- | --- |
| (this) | `docs(ops): full generative-UI roadmap (A/B/C + 4-plane), doc reconciliation, swarm handoff` |

## What changed

| File | Change |
| --- | --- |
| `_ops/roadmaps/agent-generative-ui-roadmap.md` | **NEW.** Full plan. Authoritative. |
| `_ops/roadmaps/A-B-roadmap.md` | **REMOVED** (earlier wrong-scope guess; superseded). |
| `docs/README.md` | Fixed stale versions; fixed dangling `generative-ui-integration-audit.md` link → real audit location + new roadmap. |
| `docs/publishing.md` | Same version fixes. |
| `docs/architecture.md` | Fixed stale counts: presets 113→125, motion 17→20 recipes / 15 components, templates 5→17 + 8 harvested, registry 154→174. |
| `docs/catalog.md` | Fixed stale counts: apps 23→25, templates 5→17, registry 154/16→174/17. |
| `_ops/roadmaps/roadmap.md`, `framer-templates-roadmap.md` | contracts 0.4.0, cli 0.4.0; theme/builder/mcp pins; flagged missing `_EXTRACTION-REPORT.md`. |

## Not touched (read-only)

`_ops/user-notes/**` (including `agent-gen.md`, restored byte-identical to HEAD, blob `3b5d9b7`) · `_ops/roadmaps/Untitled.txt` · `_ops/references/` · `vendor/daisyui/`.

## Swarm lanes

| Lane | Items | Owns |
| --- | --- | --- |
| 1 Engine | P2, A1, A2 parser | `packages/generative/` |
| 2 UI | P1, A3 frame, `./react` | `apps/studio/src/primitives/ai/`, `showcase/ai/`, `packages/generative/src/react/` |
| 3 Wire | A3 adapter, B1, B2 | `packages/adapters/*`, `packages/mcp/` |
| 4 Contracts | P3 refinements | `packages/foundation/contracts/`, `core/` |
| 5 Studio | background editor space | `apps/studio/src/workbench/`, `builder/` |
| 6 Templates | Framer Waves 2–4 | `packages/templates/`, `.agents/skills/framer-import/` |
| 7 Docs | `docs/generative-ui.md`, AGENTS.MD, roadmap | `docs/`, `_ops/roadmaps/` |

## Open items (explicit)

1. `_EXTRACTION-REPORT.md` referenced by `framer-templates-roadmap.md` is missing from disk and git history. Re-author or drop the reference.
2. OIDC trusted publishers need interactive 2FA per package; `NPM_TOKEN` fallback stays.
3. Polar live checkout — account declined; adapter stays contract-tested.
4. Two open design questions in roadmap §11 (initial adapter set; `@mdocui/core` wrap vs clean-room).

## User intent & standing decisions

- **User notes are read-only. Never overwrite.**
- **No assumptions.** Claims trace to `package.json`, directory listings, git, or cited notes.
- **Full plan, end state.** Already-working code is not re-integrated.
- **Locked:** package name, canvas scope, separation principle, 4-plane boundary.
- **Scoped testing** per `AGENTS.MD`.

## Verification record

- Docs-only change. No runtime code touched.
- Every count asserted by the roadmap was measured against the code on 2026-12-28 (roadmap §14): presets 125/6 groups, styles 8, motion 20/15, templates 17, harvested 8, registry 174/17, packages 51, exporters 5, apps 25, legacy AI primitives 20.
- Two copied claims were wrong and corrected: `@navin_hill/content` has no `./react` entry (10 of 11 features are dual-entry); unmounted upstream examples measure 84, not 94.
- Font counts (261/47/457) were not independently measured; left as pre-existing doc figures.
- `agent-gen.md` restore verified: `git hash-object` == `git rev-parse HEAD:` (blob `3b5d9b7`).
- Version pins cross-checked against `packages/*/package.json`.
- `docs/generative-ui-integration-audit.md` was deliberately deleted in `8bd3b1c` (658 deletions); content lives at `_ops/audits/12-18-ingest/agent-generative-ui/audit-report.md`. Link redirected there, file not restored.

## Next session: start here

1. Read `_ops/roadmaps/agent-generative-ui-roadmap.md` §10, pick a lane.
2. Lane 1 (P2 engine) is the critical path.
3. Lanes 4, 5, 6 can start immediately in parallel.