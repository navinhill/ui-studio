# Generative UI integration audit handoff — 2026-12-28

## Baseline and change

- UI Studio baseline: `76df962ed0fa1b0283815c9abe4dc37ab349d2f8` (`main`, matching `origin/main` before this documentation change).
- Added `docs/generative-ui-integration-audit.md`: a pre-decision audit and integration report covering all 14 requested vendors, current official protocol guidance, UI Studio's actual surfaces, a proposed canonical envelope/profile model, progressive non-disclosure, unified CLI/GUI/agent installs, edge cases, and 20 user-discussion decisions.
- Linked the report from `docs/README.md`.
- No runtime/product code, dependencies, vendor files, or extraction behavior changed. The existing untracked `_ops/references/` and `vendor/daisyui/` paths were not touched or staged.

## Audited source revisions

| Vendor | Pinned commit |
| --- | --- |
| openui | `b9ed7d22afcdb964241ae584d20343eef964e049` |
| a2ui | `929c45ed134fd725ac6448bed7a6d825ec7bb10b` |
| OpenIntelligentUI | `6f93d01581ac97d46ef1ac8ebc078e36c50bd4cf` |
| ai | `7309a128ddb74a5a4506331ce6a1b88b55e369c4` |
| json-render | `6907fa9944d22878bb3b62eb36b4dc1963d45f0b` |
| CopilotKit | `922acb9a4d4d6708f43b92ede3b5a38c340d8671` |
| assistant-ui | `f4f2c971b9ea5eba4a562c48050b9e23fe20dfbe` |
| mcp-ui | `2b10490910943640deeb2d9012ad417d4c0e9025` |
| excalidraw-studio | `710ea8818ccab07cd5a84832caebe2fe06b60f7b` |
| ext-apps | `28501ce9f6db6f3adf170915ebdbb2dac6915da3` |
| AGenUI | `66333730bdd934694caa99bc3c42fa0796438bf7` |
| prefab | `5f47cbb8abdbdcbe86bc55b53b44b7dcce24cc66` |
| mdocui | `c7ce0f732c4f774c4ae75844b77e8e85b3c8a768` |
| shadify | `07ffbae682e6834d055bdd1260938f8541c10118` |

Thirteen forks exactly matched their upstream HEADs at audit time. `mdocui` was one commit behind; the later upstream commit changed only `README.md` and `SKILL.md`.

## Verification

- Five scoped subagents completed standards and 11 vendor audits. The broad remaining agent was cancelled without output; `openui`, `OpenIntelligentUI`, and `AGenUI` were audited directly from pinned local source instead.
- Mechanically validated 464 unique subagent permalinks against pinned files and line ranges. Two additional ranges exceeded EOF by one/two lines; claims were manually verified and corrected in the consolidated report.
- All 80 GitHub blob citations in the final report passed local repository, SHA, file-existence, and line-range validation.
- Confirmed 14 vendor audit subsections, the user-discussion gate and stop marker, no TODO/TBD/FIXME placeholders, and the docs index link.
- `git diff --check` passed. Documentation-only change; no code tests were required.
- Current official sources independently checked include core MCP `2026-07-28`, Stable MCP Apps `2026-01-26`, AG-UI `1.0`, A2UI `1.0`, Agent Skills, Skills over MCP Beta, MCP authorization, and WCAG 2.2.

## User intent and gate

- Goal: integrated agent access through cohesive progressive non-disclosure via MCP or integrated skills, plus uniform CLI/in-app/agent-driven install flows, while remaining agnostic and adaptable.
- Requirement honored: full audit and integration mapping before implementation; no assumptions; current official guidance; subagents directed and independently verified.
- Stopped at **User Discussion**. The report does not approve implementation or a final extraction sequence. The next artifact after user decisions is the vendor-specific extraction plan.
- Important conclusions: use profiles rather than one universal UI schema; prefer A2UI 1.0 for declarative surfaces; isolate A2UI 0.9; use one Stable MCP Apps host; keep AG-UI events and AI SDK messages distinct; preserve `StudioDocument` as durable authoring state; make install plans deterministic and approval-bound; keep generated code opt-in.
