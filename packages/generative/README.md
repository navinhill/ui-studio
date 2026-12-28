# @navin_hill/ui-studio-generative

Pure headless generative-UI engine for ui-studio. Zero runtime dependencies beyond Zod 4 — React is a peer dependency, only required for the `./react` bindings.

## Installation

```bash
pnpm add @navin_hill/ui-studio-generative
# React bindings (optional):
pnpm add react react-dom
```

## Package structure

- `.` — pure-TS core: security primitives, catalog, StateStore, RFC 6902 stream compiler, surface IR, A2UI 1.0 translator, clean-room prose tokenizer, StudioDocument bridge, AgentStreamPort seam, Mock adapter.
- `./react` — React bindings: `GenerativeSurface`, `StreamingProseSurface`, `useGenerativeSurface`, default component registry.

## Quick start

```ts
import { A2UiTranslator, DEFAULT_UI_CATALOG } from "@navin_hill/ui-studio-generative"

const translator = new A2UiTranslator({ catalog: DEFAULT_UI_CATALOG })

const diags = translator.ingest({
  surfaceId: "s1",
  catalogId: "ui-studio/default@1",
  components: [
    { id: "root", component: "stack", direction: "vertical", gap: 4, children: ["k1"] },
    { id: "k1", component: "metric", label: "MRR", value: "$42k", delta: "+14%" },
  ],
})
```

## Security posture

- Prototype-poisoning keys (`__proto__`, `constructor`, `prototype`) are rejected on every write.
- Agent-supplied URLs are sanitized (`javascript:`, `data:`, `blob:`, protocol-relative are blocked; `data:image/*;base64` allowed for image sinks).
- Component props are validated fail-closed against the catalog; unknown components and invalid props are rejected.
- A 64-step action-chain budget bounds chained dispatches.

## Specifications implemented

- **A2UI 1.0** — `createSurface`, `updateComponents`, `updateDataModel`, `deleteSurface` envelopes; `@path` bindings; typed action intents. A2UI 0.9 is explicitly rejected.
- **RFC 6901** (JSON Pointer) + **RFC 6902** (JSON Patch) — reactive StateStore + streaming JSONL patch compiler.
- **JSON Schema 2020-12** — catalog prop schemas exported for agent tool-calling prompts.
- **A2 clean-room prose parser** — streaming tokenizer for `{% component prop="value" /%}` inline tags; blocks raw HTML and unsafe URLs.

## React bindings

```tsx
import { GenerativeSurface, useGenerativeSurface } from "@navin_hill/ui-studio-generative/react"
import { resolveSurface } from "@navin_hill/ui-studio-generative"

// Resolve an A2UI surface, then render it with React.
const surface = translator.getSurface("s1")!
const context = translator.resolveContext("s1")!
const { tree } = resolveSurface(surface, context)

<GenerativeSurface surface={surface} context={context} />
```

## Roadmap status

See `_ops/roadmaps/agent-generative-ui-roadmap.md` for the full execution record. This package covers Lane 1 (P2 engine), Lane 2 (A1/A2 translators), and Lane 3 (P1 React bindings).