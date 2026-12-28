/**
 * @navin_hill/ui-studio-generative — the generative UI engine.
 *
 * Pure-TS core (Plane 1/2 of the roadmap): security, reactive state,
 * streaming patch compilation, the catalog, the surface IR, the A2UI 1.0
 * translator, the clean-room prose tokenizer, the Studio bridge, and the
 * AgentStreamPort seam. React bindings live at `@navin_hill/ui-studio-generative/react`.
 */

export {
  PROTOTYPE_KEYS,
  ACTION_CHAIN_BUDGET,
  findPrototypeKeys,
  parseJsonSafe,
  sanitizeUrl,
  coerceDisplayString,
  ActionBudget,
  type Diagnostic,
} from "./security.ts"

export {
  StateStore,
  parsePointer,
  joinPointer,
  type PatchOp,
  type StoreListener,
} from "./state-store.ts"

export {
  PatchOpSchema,
  JsonlPatchCompiler,
  type StreamCompilerEvents,
} from "./patches.ts"

export {
  CATALOG_TONES,
  CATALOG_PROP_SCHEMAS,
  DEFAULT_CATALOG_COMPONENTS,
  DEFAULT_UI_CATALOG,
  listCatalogSummary,
  getCatalogSchemas,
  renderCatalogPrompt,
  validateComponentProps,
  type CatalogTone,
  type CatalogComponentId,
  type CatalogComponentDef,
  type UiCatalog,
  type CatalogSummaryEntry,
  type CatalogVerbosity,
  type PropValidationResult,
  type PropValidationFailure,
} from "./catalog.ts"

export {
  createSurfaceModel,
  upsertComponent,
  resolveDynamic,
  resolveSurface,
  expandTemplate,
  type SurfaceComponent,
  type SurfaceModel,
  type ResolvedComponent,
  type ResolveContext,
} from "./surface.ts"

export {
  A2UI_PROTOCOL_VERSION,
  A2UiTranslator,
  CreateSurfaceSchema,
  UpdateComponentsSchema,
  UpdateDataModelSchema,
  DeleteSurfaceSchema,
  CallRendererFunctionSchema,
  ActionMessageSchema,
  type ActionIntent,
  type A2UiSurface,
  type A2UiTranslatorOptions,
} from "./a2ui.ts"

export {
  ProseTokenizer,
  toBlocks,
  tokensToText,
  PROSE_TAG_MAX_PROPS,
  type ComponentNode,
  type ProseToken,
  type ProseBlock,
  type ProseTokenizerOptions,
} from "./prose.ts"

export {
  surfaceToStudioDocument,
  type SurfaceToStudioOptions,
  type SurfaceToStudioResult,
} from "./studio-bridge.ts"

export {
  dispatchPart,
  isGenerativePart,
  fromChatTransport,
  type AgentStreamPart,
  type AgentStreamPartType,
  type AgentStreamRequest,
  type ApprovalDecision,
  type AgentStreamPort,
  type PartHandlers,
} from "./agent-stream.ts"

export {
  MockAgentStream,
  MOCK_SCENARIOS,
  getMockScenario,
  type MockScenario,
  type MockRunRecord,
} from "./mock.ts"