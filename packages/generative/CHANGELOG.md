# Changelog

## 0.2.0

### Minor Changes

- Add `@navin_hill/ui-studio-generative` — pure-TS generative UI engine: UiCatalog (Zod 4 → JSON Schema 2020-12), A2UI 1.0 translator, clean-room prose+inline-tag tokenizer, reactive JSON-Pointer StateStore, RFC 6902 stream compiler, StudioDocument promotion bridge, AgentStreamPort seam, Mock/Scenario adapter, plus React bindings (`GenerativeSurface`, `StreamingProseSurface`, `useGenerativeSurface`).

## 0.1.0

- Initial release of `@navin_hill/ui-studio-generative`.
- P2 engine: UiCatalog (Zod 4 → JSON Schema 2020-12), security primitives (prototype-key rejection, URL sanitizer, fail-closed props, 64-step action budget), reactive JSON-Pointer StateStore, RFC 6902 streaming JSONL patch compiler, surface IR with template expansion, StudioDocument promotion bridge, AgentStreamPort seam, Mock/Scenario adapter.
- A1: A2UI 1.0 translator — Zod-validated envelopes (createSurface/updateComponents/updateDataModel/deleteSurface), version gate, @path bindings, typed action intents, conformance fixtures.
- A2: Clean-room prose + inline tag tokenizer (~250 lines, zero @mdocui deps); blocks raw HTML, javascript:, prototype keys; partial-chunk buffering; unclosed-tag degradation.
- P1 React bindings: GenerativeSurface, StreamingProseSurface, useGenerativeSurface, default component registry for all 15 catalog components.
- Tests: 47 fixtures covering security, catalog, StateStore, patch compiler, A2UI translator, prose tokenizer, Studio bridge, and Mock adapter.