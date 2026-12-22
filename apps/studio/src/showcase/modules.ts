import type { ComponentType } from "react"
import catalog from "../catalog/generated.json"
import curated from "./curated-groups.json"
import type { CatalogGroup, CatalogItem, CatalogSubgroup } from "../catalog/types"
import { demoModules, demoSources } from "./generated-modules"

type Loader = () => Promise<unknown>

const pickExport = <T extends Record<string, unknown>>(loader: () => Promise<T>, key: keyof T): Loader =>
  () => loader().then((mod) => ({ default: mod[key] }))

// Charts
const loadEvilRecharts = () => import("./charts/evilcharts-recharts")
const loadEvilECharts = () => import("./charts/evilcharts-echarts")
const loadEvilVariants = () => import("./charts/evilcharts-variants")
const loadTanStackCharts = () => import("./charts/tanstack-charts")
const loadShadcnAdvancedCharts = () => import("./charts/shadcn-advanced-charts")

// Data Tables (tablecn)
const loadTablecnDataTable = () => import("./tables/tablecn-data-table")
const loadTablecnDataGrid = () => import("./tables/tablecn-data-grid")

// AI Suite
const loadAiConversation = () => import("./ai/ai-conversation")
const loadAiAgentsReasoning = () => import("./ai/ai-agents-reasoning")
const loadAiDeveloperSandbox = () => import("./ai/ai-developer-sandbox")
const loadAiVoiceMedia = () => import("./ai/ai-voice-media")
const loadAiChatPrimitives = () => import("../primitives/ai/ai-chat-primitives")
const loadAiChatWorkspace = () => import("./blocks/ai-chat-workspace")

// Motion & Backgrounds
const loadMotionPrimitives = () => import("./motion/motion-primitives")
const loadBackgrounds = () => import("./backgrounds/backgrounds-suite")

// Forms, Hooks, Examples, Alerts, UI Effects, Galleries
const loadFormsDemos = () => import("./forms/forms-demos")
const loadHooksDemos = () => import("./hooks/hooks-demos")
const loadInputsDropdowns = () => import("./examples/inputs-dropdowns")
const loadFormsTabsAccordions = () => import("./examples/forms-tabs-accordions")
const loadAlertsSuite = () => import("./examples/alerts-suite")
const loadUiEffects = () => import("./examples/ui-effects")
const loadGalleryBlocks = () => import("./blocks/gallery-blocks")

// Layer 1 Primitives
const loadProDataTable = () => import("../primitives/data-table/pro-data-table")
const loadMediaPrimitives = () => import("../primitives/media/media-primitives")
const loadCodeEditor = () => import("../primitives/ide/code-editor")
const loadFileTree = () => import("../primitives/ide/file-tree")
const loadTerminalSurface = () => import("../primitives/ide/terminal-surface")
const loadNodeWorkflowCanvas = () => import("../primitives/canvas/node-workflow-canvas")
const loadNetworkGraph = () => import("../primitives/canvas/network-graph")
const loadRichTextEditor = () => import("../primitives/editor/rich-text-editor")

// Layer 2 Composed Blocks
const loadProDataTableCrud = () => import("./blocks/pro-data-table-crud")
const loadMediaGalleryBlock = () => import("./blocks/media-gallery-block")
const loadChangelogBlock = () => import("./blocks/changelog-block")
const loadCanvasBlocks = () => import("./blocks/canvas-blocks")
const loadKanbanBoardBlock = () => import("./blocks/kanban-board-block")
const loadAuthBlocks = () => import("./blocks/auth-blocks")
const loadMarketingBlocks = () => import("./blocks/marketing-blocks")

// Layer 3 Structural Shells
const loadStructuralShells = () => import("./app-shells/structural-shells")

const curatedComponents: Record<string, Loader> = {
  // EvilCharts (Recharts + ECharts unified)
  "showcase/charts/evilcharts-recharts#area": pickExport(loadEvilRecharts, "EvilRechartsAreaDemo"),
  "showcase/charts/evilcharts-recharts#bar": pickExport(loadEvilRecharts, "EvilRechartsBarDemo"),
  "showcase/charts/evilcharts-recharts#line": pickExport(loadEvilRecharts, "EvilRechartsLineDemo"),
  "showcase/charts/evilcharts-recharts#composed": pickExport(loadEvilRecharts, "EvilRechartsComposedDemo"),
  "showcase/charts/evilcharts-recharts#pie": pickExport(loadEvilRecharts, "EvilRechartsPieDemo"),
  "showcase/charts/evilcharts-recharts#radar": pickExport(loadEvilRecharts, "EvilRechartsRadarDemo"),
  "showcase/charts/evilcharts-recharts#radial": pickExport(loadEvilRecharts, "EvilRechartsRadialDemo"),
  "showcase/charts/evilcharts-recharts#heatmap": pickExport(loadEvilRecharts, "EvilRechartsHeatmapDemo"),
  "showcase/charts/evilcharts-recharts#sankey": pickExport(loadEvilRecharts, "EvilRechartsSankeyDemo"),
  "showcase/charts/evilcharts-echarts#area": pickExport(loadEvilECharts, "EvilEChartsAreaDemo"),
  "showcase/charts/evilcharts-echarts#bar": pickExport(loadEvilECharts, "EvilEChartsBarDemo"),
  "showcase/charts/evilcharts-echarts#line": pickExport(loadEvilECharts, "EvilEChartsLineDemo"),
  "showcase/charts/evilcharts-echarts#composed": pickExport(loadEvilECharts, "EvilEChartsComposedDemo"),
  "showcase/charts/evilcharts-echarts#pie": pickExport(loadEvilECharts, "EvilEChartsPieDemo"),
  "showcase/charts/evilcharts-echarts#radar": pickExport(loadEvilECharts, "EvilEChartsRadarDemo"),
  "showcase/charts/evilcharts-echarts#radial": pickExport(loadEvilECharts, "EvilEChartsRadialDemo"),
  "showcase/charts/evilcharts-echarts#heatmap": pickExport(loadEvilECharts, "EvilEChartsHeatmapDemo"),
  "showcase/charts/evilcharts-echarts#sankey": pickExport(loadEvilECharts, "EvilEChartsSankeyDemo"),
  "showcase/charts/evilcharts-variants#area-hatched": pickExport(loadEvilVariants, "EvilAreaHatchedDemo"),
  "showcase/charts/evilcharts-variants#area-dashed-bump": pickExport(loadEvilVariants, "EvilAreaDashedBumpDemo"),
  "showcase/charts/evilcharts-variants#bar-hatched": pickExport(loadEvilVariants, "EvilBarHatchedDemo"),
  "showcase/charts/evilcharts-variants#bar-glowing-stacked": pickExport(loadEvilVariants, "EvilBarGlowingStackedDemo"),
  "showcase/charts/evilcharts-variants#bar-horizontal-striped": pickExport(loadEvilVariants, "EvilBarHorizontalStripedDemo"),
  "showcase/charts/evilcharts-variants#line-animated-dashed": pickExport(loadEvilVariants, "EvilLineAnimatedDashedDemo"),
  "showcase/charts/evilcharts-variants#line-step-echarts": pickExport(loadEvilVariants, "EvilLineStepEChartsDemo"),
  "showcase/charts/evilcharts-variants#composed-hatched": pickExport(loadEvilVariants, "EvilComposedHatchedDemo"),
  "showcase/charts/evilcharts-variants#composed-duotone-echarts": pickExport(loadEvilVariants, "EvilComposedDuotoneEChartsDemo"),
  "showcase/charts/evilcharts-variants#pie-donut-padded": pickExport(loadEvilVariants, "EvilPieDonutPaddedDemo"),
  "showcase/charts/evilcharts-variants#pie-donut-echarts": pickExport(loadEvilVariants, "EvilPieDonutEChartsDemo"),
  "showcase/charts/evilcharts-variants#radar-lines": pickExport(loadEvilVariants, "EvilRadarLinesOnlyDemo"),
  "showcase/charts/evilcharts-variants#radar-circle-echarts": pickExport(loadEvilVariants, "EvilRadarCircleEChartsDemo"),
  "showcase/charts/evilcharts-variants#radial-semi": pickExport(loadEvilVariants, "EvilRadialSemiDemo"),
  "showcase/charts/evilcharts-variants#radial-semi-echarts": pickExport(loadEvilVariants, "EvilRadialSemiEChartsDemo"),
  "showcase/charts/evilcharts-variants#heatmap-rounded": pickExport(loadEvilVariants, "EvilHeatmapRoundedDemo"),
  "showcase/charts/evilcharts-variants#sankey-gradient": pickExport(loadEvilVariants, "EvilSankeyGradientDemo"),
  "showcase/charts/evilcharts-variants#sankey-solid-echarts": pickExport(loadEvilVariants, "EvilSankeySolidEChartsDemo"),

  // TanStack Charts (complete suite)
  "showcase/charts/tanstack#area": pickExport(loadTanStackCharts, "TanStackAreaDemo"),
  "showcase/charts/tanstack#multi-series": pickExport(loadTanStackCharts, "TanStackMultiSeriesDemo"),
  "showcase/charts/tanstack#difference": pickExport(loadTanStackCharts, "TanStackDifferenceDemo"),
  "showcase/charts/tanstack#step-line": pickExport(loadTanStackCharts, "TanStackStepLineDemo"),
  "showcase/charts/tanstack#grouped-bar": pickExport(loadTanStackCharts, "TanStackGroupedBarDemo"),
  "showcase/charts/tanstack#horizontal-bar": pickExport(loadTanStackCharts, "TanStackHorizontalBarDemo"),
  "showcase/charts/tanstack#waterfall": pickExport(loadTanStackCharts, "TanStackWaterfallDemo"),
  "showcase/charts/tanstack#scatter-regression": pickExport(loadTanStackCharts, "TanStackScatterRegressionDemo"),
  "showcase/charts/tanstack#vector-field": pickExport(loadTanStackCharts, "TanStackVectorFieldDemo"),
  "showcase/charts/tanstack#histogram": pickExport(loadTanStackCharts, "TanStackHistogramDemo"),
  "showcase/charts/tanstack#boxplot": pickExport(loadTanStackCharts, "TanStackBoxPlotDemo"),
  "showcase/charts/tanstack#violin": pickExport(loadTanStackCharts, "TanStackViolinDemo"),
  "showcase/charts/tanstack#ridgeline": pickExport(loadTanStackCharts, "TanStackRidgelineDemo"),
  "showcase/charts/tanstack#waffle": pickExport(loadTanStackCharts, "TanStackWaffleDemo"),
  "showcase/charts/tanstack#hexbin": pickExport(loadTanStackCharts, "TanStackHexbinDemo"),
  "showcase/charts/tanstack#density": pickExport(loadTanStackCharts, "TanStackDensityDemo"),
  "showcase/charts/tanstack#voronoi": pickExport(loadTanStackCharts, "TanStackVoronoiDemo"),
  "showcase/charts/tanstack#treemap": pickExport(loadTanStackCharts, "TanStackTreemapDemo"),
  "showcase/charts/tanstack#sunburst": pickExport(loadTanStackCharts, "TanStackSunburstDemo"),
  "showcase/charts/tanstack#sankey": pickExport(loadTanStackCharts, "TanStackSankeyDemo"),
  "showcase/charts/tanstack#polar-pie": pickExport(loadTanStackCharts, "TanStackPolarPieDemo"),
  "showcase/charts/tanstack#radial-bar": pickExport(loadTanStackCharts, "TanStackRadialBarDemo"),
  "showcase/charts/tanstack#polar-radar": pickExport(loadTanStackCharts, "TanStackPolarRadarDemo"),
  "showcase/charts/tanstack#candlestick": pickExport(loadTanStackCharts, "TanStackCandlestickDemo"),
  "showcase/charts/tanstack#gantt": pickExport(loadTanStackCharts, "TanStackGanttDemo"),

  // shadcn.io Advanced & Geo Charts
  "showcase/charts/shadcn-adv#vector-field": pickExport(loadShadcnAdvancedCharts, "ShadcnVectorFieldDemo"),
  "showcase/charts/shadcn-adv#radial": pickExport(loadShadcnAdvancedCharts, "ShadcnRadialDemo"),
  "showcase/charts/shadcn-adv#density": pickExport(loadShadcnAdvancedCharts, "ShadcnDensityDemo"),
  "showcase/charts/shadcn-adv#hexbin": pickExport(loadShadcnAdvancedCharts, "ShadcnHexbinDemo"),
  "showcase/charts/shadcn-adv#diverging": pickExport(loadShadcnAdvancedCharts, "ShadcnDivergingDemo"),
  "showcase/charts/shadcn-adv#treemap": pickExport(loadShadcnAdvancedCharts, "ShadcnTreemapDemo"),
  "showcase/charts/shadcn-adv#stream": pickExport(loadShadcnAdvancedCharts, "ShadcnStreamDemo"),
  "showcase/charts/shadcn-adv#marimekko": pickExport(loadShadcnAdvancedCharts, "ShadcnMarimekkoDemo"),
  "showcase/charts/shadcn-adv#waffle": pickExport(loadShadcnAdvancedCharts, "ShadcnWaffleDemo"),
  "showcase/charts/shadcn-adv#gantt": pickExport(loadShadcnAdvancedCharts, "ShadcnGanttDemo"),
  "showcase/charts/shadcn-adv#funnel": pickExport(loadShadcnAdvancedCharts, "ShadcnFunnelDemo"),
  "showcase/charts/shadcn-adv#ridgeline": pickExport(loadShadcnAdvancedCharts, "ShadcnRidgelineDemo"),
  "showcase/charts/shadcn-adv#live-line": pickExport(loadShadcnAdvancedCharts, "ShadcnLiveLineDemo"),
  "showcase/charts/shadcn-adv#composed": pickExport(loadShadcnAdvancedCharts, "ShadcnComposedDemo"),
  "showcase/charts/shadcn-adv#candlestick": pickExport(loadShadcnAdvancedCharts, "ShadcnCandlestickDemo"),
  "showcase/charts/shadcn-adv#scatter": pickExport(loadShadcnAdvancedCharts, "ShadcnScatterDemo"),
  "showcase/charts/shadcn-adv#choropleth": pickExport(loadShadcnAdvancedCharts, "ShadcnChoroplethDemo"),
  "showcase/charts/shadcn-adv#globe": pickExport(loadShadcnAdvancedCharts, "ShadcnGlobeDemo"),
  "showcase/charts/shadcn-adv#route-map": pickExport(loadShadcnAdvancedCharts, "ShadcnRouteMapDemo"),
  "showcase/charts/shadcn-adv#bubble-map": pickExport(loadShadcnAdvancedCharts, "ShadcnBubbleMapDemo"),

  // Data Tables (tablecn + Pro)
  "showcase/tables#tablecn-data-table": pickExport(loadTablecnDataTable, "TablecnDataTableDemo"),
  "showcase/tables#tablecn-data-grid": pickExport(loadTablecnDataGrid, "TablecnDataGridDemo"),
  "primitives/pro-data-table#demo": pickExport(loadProDataTable, "ProDataTableDemo"),
  "showcase/blocks#pro-data-table-crud": pickExport(loadProDataTableCrud, "ProDataTableCrudBlock"),

  // AI Components Suite
  "primitives/ai-chat#demo": pickExport(loadAiChatPrimitives, "AiChatPrimitivesDemo"),
  "showcase/blocks#ai-chat-workspace": pickExport(loadAiChatWorkspace, "AiChatWorkspaceBlock"),
  "showcase/ai#chat-bubble-scroller": pickExport(loadAiConversation, "AiChatBubbleScrollerDemo"),
  "showcase/ai#branch-prompt-attachments": pickExport(loadAiConversation, "AiBranchPromptAttachmentsDemo"),
  "showcase/ai#citations-sources": pickExport(loadAiConversation, "AiCitationsSourcesDemo"),
  "showcase/ai#agent-persona-context": pickExport(loadAiAgentsReasoning, "AiAgentPersonaContextDemo"),
  "showcase/ai#reasoning-plan-queue": pickExport(loadAiAgentsReasoning, "AiReasoningPlanQueueDemo"),
  "showcase/ai#tool-trace-confirmation": pickExport(loadAiAgentsReasoning, "AiToolTraceConfirmationDemo"),
  "showcase/ai#artifact-sandbox": pickExport(loadAiDeveloperSandbox, "AiArtifactSandboxDemo"),
  "showcase/ai#dev-metadata": pickExport(loadAiDeveloperSandbox, "AiDevMetadataDemo"),
  "showcase/ai#diagnostics-tests": pickExport(loadAiDeveloperSandbox, "AiDiagnosticsTestsDemo"),
  "showcase/ai#voice-selectors": pickExport(loadAiVoiceMedia, "AiVoiceSelectorsDemo"),
  "showcase/ai#audio-generated-image": pickExport(loadAiVoiceMedia, "AiAudioGeneratedImageDemo"),

  // Motion Primitives
  "showcase/motion#text-effects": pickExport(loadMotionPrimitives, "MotionTextEffectsDemo"),
  "showcase/motion#numbers-spinning": pickExport(loadMotionPrimitives, "MotionNumbersSpinningDemo"),
  "showcase/motion#interactive-surfaces": pickExport(loadMotionPrimitives, "MotionInteractiveSurfacesDemo"),
  "showcase/motion#layout-primitives": pickExport(loadMotionPrimitives, "MotionLayoutPrimitivesDemo"),

  // Backgrounds (11)
  "showcase/backgrounds#background-canvas": pickExport(loadBackgrounds, "BackgroundCanvasDemo"),
  "showcase/backgrounds#aurora": pickExport(loadBackgrounds, "AuroraBackgroundDemo"),
  "showcase/backgrounds#beams": pickExport(loadBackgrounds, "BeamsBackgroundDemo"),
  "showcase/backgrounds#dot-pattern": pickExport(loadBackgrounds, "DotPatternBackgroundDemo"),
  "showcase/backgrounds#fog": pickExport(loadBackgrounds, "FogBackgroundDemo"),
  "showcase/backgrounds#gradient": pickExport(loadBackgrounds, "GradientBackgroundDemo"),
  "showcase/backgrounds#grid-pattern": pickExport(loadBackgrounds, "GridPatternBackgroundDemo"),
  "showcase/backgrounds#matrix": pickExport(loadBackgrounds, "MatrixBackgroundDemo"),
  "showcase/backgrounds#mesh-gradient": pickExport(loadBackgrounds, "MeshGradientBackgroundDemo"),
  "showcase/backgrounds#particles": pickExport(loadBackgrounds, "ParticlesBackgroundDemo"),
  "showcase/backgrounds#starfield": pickExport(loadBackgrounds, "StarfieldBackgroundDemo"),

  // Forms & Hooks
  "showcase/forms#registration": pickExport(loadFormsDemos, "RegistrationFormDemo"),
  "showcase/forms#validation-modes": pickExport(loadFormsDemos, "ValidationModesDemo"),
  "showcase/forms#multi-step-wizard": pickExport(loadFormsDemos, "MultiStepWizardDemo"),
  "showcase/forms#dynamic-field-array": pickExport(loadFormsDemos, "DynamicFieldArrayDemo"),
  "showcase/forms#hooks-sandbox": pickExport(loadFormsDemos, "FormHooksSandboxDemo"),
  "showcase/examples#form-with-checkbox": pickExport(loadFormsTabsAccordions, "FormWithCheckboxDemo"),
  "showcase/examples#form-with-mixed-controls": pickExport(loadFormsTabsAccordions, "FormWithMixedControlsDemo"),
  "showcase/examples#form-with-radio-buttons": pickExport(loadFormsTabsAccordions, "FormWithRadioButtonsDemo"),
  "showcase/examples#form-with-switch": pickExport(loadFormsTabsAccordions, "FormWithSwitchDemo"),
  "showcase/hooks#state-storage": pickExport(loadHooksDemos, "HooksStateStorageDemo"),
  "showcase/hooks#timing-debounce": pickExport(loadHooksDemos, "HooksTimingDebounceDemo"),
  "showcase/hooks#dom-viewport": pickExport(loadHooksDemos, "HooksDomViewportDemo"),
  "showcase/hooks#browser-lifecycle": pickExport(loadHooksDemos, "HooksBrowserLifecycleDemo"),

  // shadcn.io Examples (Dropdowns, Inputs, Tabs, Accordions, Alerts, AlertDialog, UI Effects)
  "showcase/examples#account-settings-dropdown": pickExport(loadInputsDropdowns, "AccountSettingsDropdownDemo"),
  "showcase/examples#block-type-selector": pickExport(loadInputsDropdowns, "BlockTypeSelectorDropdownDemo"),
  "showcase/examples#date-input": pickExport(loadInputsDropdowns, "DateInputDemo"),
  "showcase/examples#password-input-toggle": pickExport(loadInputsDropdowns, "PasswordInputWithToggleDemo"),
  "showcase/examples#number-input-controls": pickExport(loadInputsDropdowns, "NumberInputWithControlsDemo"),
  "showcase/examples#phone-input": pickExport(loadInputsDropdowns, "PhoneInputDemo"),
  "showcase/examples#tabs-suite": pickExport(loadFormsTabsAccordions, "TabsExamplesSuiteDemo"),
  "showcase/examples#plus-minus-accordions": pickExport(loadFormsTabsAccordions, "PlusMinusAccordionsDemo"),
  "showcase/examples#alert-dialog-centered": pickExport(loadFormsTabsAccordions, "AlertDialogCenteredIconDemo"),
  "showcase/examples#alerts-featured": pickExport(loadAlertsSuite, "AlertFeaturedExamplesDemo"),
  "showcase/examples#alerts-all": pickExport(loadAlertsSuite, "AlertAllFreeExamplesDemo"),
  "showcase/effects#card-3d": pickExport(loadUiEffects, "Card3DDemo"),
  "showcase/effects#marquee-3d": pickExport(loadUiEffects, "Marquee3DDemo"),
  "showcase/effects#pin-3d": pickExport(loadUiEffects, "Pin3DDemo"),
  "showcase/effects#animated-beam": pickExport(loadUiEffects, "AnimatedBeamDemo"),
  "showcase/effects#animated-testimonials": pickExport(loadUiEffects, "AnimatedTestimonialsDemo"),
  "showcase/effects#micro-effects": pickExport(loadUiEffects, "AnimatedMicroEffectsDemo"),

  // Layer 1 Primitives
  "primitives/media#demo": pickExport(loadMediaPrimitives, "MediaPrimitivesDemo"),
  "primitives/code-editor#demo": pickExport(loadCodeEditor, "CodeEditorDemo"),
  "primitives/file-tree#demo": pickExport(loadFileTree, "FileTreeDemo"),
  "primitives/terminal-surface#demo": pickExport(loadTerminalSurface, "TerminalSurfaceDemo"),
  "primitives/node-workflow#demo": pickExport(loadNodeWorkflowCanvas, "NodeWorkflowCanvasDemo"),
  "primitives/network-graph#demo": pickExport(loadNetworkGraph, "NetworkGraphDemo"),
  "primitives/rich-text-editor#demo": pickExport(loadRichTextEditor, "RichTextEditorDemo"),

  // Layer 2 Composed Blocks + Galleries
  "showcase/blocks#media-gallery": pickExport(loadMediaGalleryBlock, "MediaGalleryBlock"),
  "showcase/blocks#changelog": pickExport(loadChangelogBlock, "ChangelogBlock"),
  "showcase/blocks#node-workflow": pickExport(loadCanvasBlocks, "NodeWorkflowBlock"),
  "showcase/blocks#network-graph": pickExport(loadCanvasBlocks, "NetworkGraphBlock"),
  "showcase/blocks#kanban-board": pickExport(loadKanbanBoardBlock, "KanbanBoardBlock"),
  "showcase/blocks#auth-screens": pickExport(loadAuthBlocks, "AuthBlocksSuite"),
  "showcase/blocks#marketing-sections": pickExport(loadMarketingBlocks, "MarketingSectionsSuite"),
  "showcase/blocks#gallery-carousel-3d": pickExport(loadGalleryBlocks, "GalleryCarousel3DDemo"),
  "showcase/blocks#gallery-carousel-vertical": pickExport(loadGalleryBlocks, "GalleryCarouselVerticalDemo"),
  "showcase/blocks#gallery-app-screens": pickExport(loadGalleryBlocks, "GalleryAppScreensDemo"),
  "showcase/blocks#gallery-carousel": pickExport(loadGalleryBlocks, "GalleryCarouselDemo"),
  "showcase/blocks#gallery-coverflow": pickExport(loadGalleryBlocks, "GalleryCoverflowDemo"),

  // Layer 3 Structural Shells
  "showcase/app-shells#sidebar": pickExport(loadStructuralShells, "SidebarApplicationShell"),
  "showcase/app-shells#inset": pickExport(loadStructuralShells, "InsetFloatingShell"),
  "showcase/app-shells#dual-rail": pickExport(loadStructuralShells, "DualRailShell"),
  "showcase/app-shells#top-nav": pickExport(loadStructuralShells, "TopNavShell"),
  "showcase/app-shells#hybrid": pickExport(loadStructuralShells, "HybridNavShell"),
  "showcase/app-shells#workstation": pickExport(loadStructuralShells, "WorkstationSplitShell"),
  "showcase/app-shells#minimal": pickExport(loadStructuralShells, "MinimalFocusShell"),
}

const raw = (loader: () => Promise<{ default: string }>): Loader => () => loader().then((m) => m.default)
const rawEvilRecharts = raw(() => import("./charts/evilcharts-recharts.tsx?raw"))
const rawEvilECharts = raw(() => import("./charts/evilcharts-echarts.tsx?raw"))
const rawEvilVariants = raw(() => import("./charts/evilcharts-variants.tsx?raw"))
const rawTanStackCharts = raw(() => import("./charts/tanstack-charts.tsx?raw"))
const rawShadcnAdv = raw(() => import("./charts/shadcn-advanced-charts.tsx?raw"))
const rawFormsDemos = raw(() => import("./forms/forms-demos.tsx?raw"))
const rawFormHooks = raw(() => import("./forms/hooks.ts?raw"))
const rawShadcnHooks = raw(() => import("./hooks/shadcn-hooks.ts?raw"))
const rawInputsDropdowns = raw(() => import("./examples/inputs-dropdowns.tsx?raw"))
const rawFormsTabsAccordions = raw(() => import("./examples/forms-tabs-accordions.tsx?raw"))
const rawAlertsSuite = raw(() => import("./examples/alerts-suite.tsx?raw"))
const rawUiEffects = raw(() => import("./examples/ui-effects.tsx?raw"))
const rawMotion = raw(() => import("./motion/motion-primitives.tsx?raw"))
const rawBackgrounds = raw(() => import("./backgrounds/backgrounds-suite.tsx?raw"))
const rawGallery = raw(() => import("./blocks/gallery-blocks.tsx?raw"))
const rawStructuralShells = raw(() => import("./app-shells/structural-shells.tsx?raw"))

const mapPrefix = (prefix: string, loader: Loader) =>
  Object.fromEntries(Object.keys(curatedComponents).filter((k) => k.startsWith(prefix)).map((k) => [k, loader]))

const curatedSources: Record<string, Loader> = {
  ...mapPrefix("showcase/charts/evilcharts-recharts#", rawEvilRecharts),
  ...mapPrefix("showcase/charts/evilcharts-echarts#", rawEvilECharts),
  ...mapPrefix("showcase/charts/evilcharts-variants#", rawEvilVariants),
  ...mapPrefix("showcase/charts/tanstack#", rawTanStackCharts),
  ...mapPrefix("showcase/charts/shadcn-adv#", rawShadcnAdv),
  ...mapPrefix("showcase/motion#", rawMotion),
  ...mapPrefix("showcase/backgrounds#", rawBackgrounds),
  ...mapPrefix("showcase/hooks#", rawShadcnHooks),
  ...mapPrefix("showcase/effects#", rawUiEffects),
  "showcase/tables#tablecn-data-table": raw(() => import("./tables/tablecn-data-table.tsx?raw")),
  "showcase/tables#tablecn-data-grid": raw(() => import("./tables/tablecn-data-grid.tsx?raw")),
  "showcase/ai#chat-bubble-scroller": raw(() => import("./ai/ai-conversation.tsx?raw")),
  "showcase/ai#branch-prompt-attachments": raw(() => import("./ai/ai-conversation.tsx?raw")),
  "showcase/ai#citations-sources": raw(() => import("./ai/ai-conversation.tsx?raw")),
  "showcase/ai#agent-persona-context": raw(() => import("./ai/ai-agents-reasoning.tsx?raw")),
  "showcase/ai#reasoning-plan-queue": raw(() => import("./ai/ai-agents-reasoning.tsx?raw")),
  "showcase/ai#tool-trace-confirmation": raw(() => import("./ai/ai-agents-reasoning.tsx?raw")),
  "showcase/ai#artifact-sandbox": raw(() => import("./ai/ai-developer-sandbox.tsx?raw")),
  "showcase/ai#dev-metadata": raw(() => import("./ai/ai-developer-sandbox.tsx?raw")),
  "showcase/ai#diagnostics-tests": raw(() => import("./ai/ai-developer-sandbox.tsx?raw")),
  "showcase/ai#voice-selectors": raw(() => import("./ai/ai-voice-media.tsx?raw")),
  "showcase/ai#audio-generated-image": raw(() => import("./ai/ai-voice-media.tsx?raw")),
  "showcase/forms#registration": rawFormsDemos,
  "showcase/forms#validation-modes": rawFormsDemos,
  "showcase/forms#multi-step-wizard": rawFormsDemos,
  "showcase/forms#dynamic-field-array": rawFormsDemos,
  "showcase/forms#hooks-sandbox": rawFormHooks,
  "showcase/examples#account-settings-dropdown": rawInputsDropdowns,
  "showcase/examples#block-type-selector": rawInputsDropdowns,
  "showcase/examples#date-input": rawInputsDropdowns,
  "showcase/examples#password-input-toggle": rawInputsDropdowns,
  "showcase/examples#number-input-controls": rawInputsDropdowns,
  "showcase/examples#phone-input": rawInputsDropdowns,
  "showcase/examples#form-with-checkbox": rawFormsTabsAccordions,
  "showcase/examples#form-with-mixed-controls": rawFormsTabsAccordions,
  "showcase/examples#form-with-radio-buttons": rawFormsTabsAccordions,
  "showcase/examples#form-with-switch": rawFormsTabsAccordions,
  "showcase/examples#tabs-suite": rawFormsTabsAccordions,
  "showcase/examples#plus-minus-accordions": rawFormsTabsAccordions,
  "showcase/examples#alert-dialog-centered": rawFormsTabsAccordions,
  "showcase/examples#alerts-featured": rawAlertsSuite,
  "showcase/examples#alerts-all": rawAlertsSuite,
  "primitives/pro-data-table#demo": raw(() => import("../primitives/data-table/pro-data-table.tsx?raw")),
  "primitives/media#demo": raw(() => import("../primitives/media/media-primitives.tsx?raw")),
  "primitives/code-editor#demo": raw(() => import("../primitives/ide/code-editor.tsx?raw")),
  "primitives/file-tree#demo": raw(() => import("../primitives/ide/file-tree.tsx?raw")),
  "primitives/terminal-surface#demo": raw(() => import("../primitives/ide/terminal-surface.tsx?raw")),
  "primitives/ai-chat#demo": raw(() => import("../primitives/ai/ai-chat-primitives.tsx?raw")),
  "primitives/node-workflow#demo": raw(() => import("../primitives/canvas/node-workflow-canvas.tsx?raw")),
  "primitives/network-graph#demo": raw(() => import("../primitives/canvas/network-graph.tsx?raw")),
  "primitives/rich-text-editor#demo": raw(() => import("../primitives/editor/rich-text-editor.tsx?raw")),
  "showcase/blocks#pro-data-table-crud": raw(() => import("./blocks/pro-data-table-crud.tsx?raw")),
  "showcase/blocks#media-gallery": raw(() => import("./blocks/media-gallery-block.tsx?raw")),
  "showcase/blocks#changelog": raw(() => import("./blocks/changelog-block.tsx?raw")),
  "showcase/blocks#ai-chat-workspace": raw(() => import("./blocks/ai-chat-workspace.tsx?raw")),
  "showcase/blocks#node-workflow": raw(() => import("./blocks/canvas-blocks.tsx?raw")),
  "showcase/blocks#network-graph": raw(() => import("./blocks/canvas-blocks.tsx?raw")),
  "showcase/blocks#kanban-board": raw(() => import("./blocks/kanban-board-block.tsx?raw")),
  "showcase/blocks#auth-screens": raw(() => import("./blocks/auth-blocks.tsx?raw")),
  "showcase/blocks#marketing-sections": raw(() => import("./blocks/marketing-blocks.tsx?raw")),
  "showcase/blocks#gallery-carousel-3d": rawGallery,
  "showcase/blocks#gallery-carousel-vertical": rawGallery,
  "showcase/blocks#gallery-app-screens": rawGallery,
  "showcase/blocks#gallery-carousel": rawGallery,
  "showcase/blocks#gallery-coverflow": rawGallery,
  ...mapPrefix("showcase/app-shells#", rawStructuralShells),
}

const components: Record<string, Loader> = { ...(demoModules as Record<string, Loader>), ...curatedComponents }
const sources: Record<string, Loader> = { ...(demoSources as Record<string, Loader>), ...curatedSources }

const mkDemo = (id: string, file: string) => ({ id, file, rtl: false, mountable: true, blockedBy: [] as string[] })
const mkItem = (
  name: string,
  title: string,
  description: string,
  source: string,
  demos: ReturnType<typeof mkDemo>[],
  layout?: "grid",
): CatalogItem => ({
  name,
  title,
  description,
  source,
  docs: false,
  ...(layout ? { layout } : {}),
  demos,
})

function collectItems(subgroups: CatalogSubgroup[]): CatalogItem[] {
  const out: CatalogItem[] = []
  for (const sg of subgroups) {
    if (sg.items) out.push(...sg.items)
    if (sg.subgroups) out.push(...collectItems(sg.subgroups))
  }
  return out
}

// ---------------------------------------------------------------------------
// Extra Components (IDE/Canvas/Media + shadcn.io Examples, Alerts & UI Effects)
// ---------------------------------------------------------------------------

const extraPrimitiveItems: CatalogItem[] = [
  mkItem("media-primitives", "Media & Uploader", "MediaCard, MediaGrid, keyboard MediaLightbox, and transport-agnostic FileDropzone.", "src/primitives/media/media-primitives.tsx", [mkDemo("primitive-media", "primitives/media#demo")]),
  mkItem("code-editor", "Code Editor", "Token-synced CodeMirror 6 editor with language resolution, word wrap, and Mod-S save bindings.", "src/primitives/ide/code-editor.tsx", [mkDemo("primitive-code-editor", "primitives/code-editor#demo")]),
  mkItem("file-tree", "File Tree", "Pluggable workspace explorer with search filtering, folder collapse, and unsaved indicators.", "src/primitives/ide/file-tree.tsx", [mkDemo("primitive-file-tree", "primitives/file-tree#demo")]),
  mkItem("terminal-surface", "Terminal Surface", "Live xterm.js terminal automatically synced to ThemeParams CSS variables.", "src/primitives/ide/terminal-surface.tsx", [mkDemo("primitive-terminal-surface", "primitives/terminal-surface#demo")]),
  mkItem("node-workflow-canvas", "Node Workflow Canvas", "MIT @xyflow/react interactive node workflow canvas with custom token-styled nodes.", "src/primitives/canvas/node-workflow-canvas.tsx", [mkDemo("primitive-node-workflow", "primitives/node-workflow#demo")]),
  mkItem("network-graph", "Network Graph", "MIT D3 v7 relationship graph with deterministic hub/tier layout, force physics, and zoom.", "src/primitives/canvas/network-graph.tsx", [mkDemo("primitive-network-graph", "primitives/network-graph#demo")]),
  mkItem("rich-text-editor", "Rich Text Editor", "Token-themed rich markdown document editor with toolbar shortcuts and live preview.", "src/primitives/editor/rich-text-editor.tsx", [mkDemo("primitive-rich-text-editor", "primitives/rich-text-editor#demo")]),
  // shadcn.io Dropdowns, Inputs, Tabs, Accordions, Alerts, AlertDialog
  mkItem("dropdown-menu-examples", "Dropdown Menu Patterns", "Account Settings dropdown and Notion-style Block Type Selector without default chevrons.", "src/showcase/examples/inputs-dropdowns.tsx", [
    mkDemo("ex-account-dropdown", "showcase/examples#account-settings-dropdown"),
    mkDemo("ex-block-type-selector", "showcase/examples#block-type-selector"),
  ]),
  mkItem("input-patterns", "Input Patterns", "Date input, password input with visibility toggle, number stepper with controls, and international phone input.", "src/showcase/examples/inputs-dropdowns.tsx", [
    mkDemo("ex-date-input", "showcase/examples#date-input"),
    mkDemo("ex-password-toggle", "showcase/examples#password-input-toggle"),
    mkDemo("ex-number-controls", "showcase/examples#number-input-controls"),
    mkDemo("ex-phone-input", "showcase/examples#phone-input"),
  ]),
  mkItem("tabs-patterns", "Tabs Patterns", "Controlled tabs, full-width equal-column tabs, and nested multi-level tabs.", "src/showcase/examples/forms-tabs-accordions.tsx", [
    mkDemo("ex-tabs-suite", "showcase/examples#tabs-suite"),
  ]),
  mkItem("accordion-patterns", "Accordion (+/- Toggle)", "Accordion form with plus/minus toggles and icon-prefixed plus/minus accordion.", "src/showcase/examples/forms-tabs-accordions.tsx", [
    mkDemo("ex-plus-minus-accordions", "showcase/examples#plus-minus-accordions"),
  ]),
  mkItem("alert-examples", "Alert Examples (All Free)", "All 25 free shadcn.io alert variants across Standard, Info, Success, Warning, and Error.", "src/showcase/examples/alerts-suite.tsx", [
    mkDemo("ex-alerts-featured", "showcase/examples#alerts-featured"),
    mkDemo("ex-alerts-all", "showcase/examples#alerts-all"),
  ]),
  mkItem("alert-dialog-confirmation", "Alert Dialog Centered Icon", "Destructive confirmation Alert Dialog with centered icon badge.", "src/showcase/examples/forms-tabs-accordions.tsx", [
    mkDemo("ex-alert-dialog-centered", "showcase/examples#alert-dialog-centered"),
  ]),
  // shadcn.io UI Effects
  mkItem("card-3d", "3D Card", "Perspective-tilting 3D card with elevated Z-depth layers.", "src/showcase/examples/ui-effects.tsx", [mkDemo("fx-card-3d", "showcase/effects#card-3d")]),
  mkItem("marquee-3d", "3D Marquee", "Tilted multi-column 3D scrolling marquee wall.", "src/showcase/examples/ui-effects.tsx", [mkDemo("fx-marquee-3d", "showcase/effects#marquee-3d")]),
  mkItem("pin-3d", "3D Pin", "Perspective hover pin card with animated beacon stem.", "src/showcase/examples/ui-effects.tsx", [mkDemo("fx-pin-3d", "showcase/effects#pin-3d")]),
  mkItem("animated-beam", "Animated Beam", "Animated SVG glowing energy beams linking source, hub, and destination nodes.", "src/showcase/examples/ui-effects.tsx", [mkDemo("fx-animated-beam", "showcase/effects#animated-beam")]),
  mkItem("animated-testimonials", "Animated Testimonials", "Stacked card-deck animated testimonials with prev/next cycling.", "src/showcase/examples/ui-effects.tsx", [mkDemo("fx-animated-testimonials", "showcase/effects#animated-testimonials")]),
  mkItem("animated-cursor-tooltip-hello", "Cursor, Tooltip, Hello & Highlight", "Animated cursor, spring avatar tooltip, calligraphy Hello effect, and Motion Highlight.", "src/showcase/examples/ui-effects.tsx", [mkDemo("fx-micro-effects", "showcase/effects#micro-effects")]),
]

// ---------------------------------------------------------------------------
// Data Tables Group (tablecn + Pro)
// ---------------------------------------------------------------------------

const tablesGroup: StudioGroup = {
  id: "tables",
  title: "Data Tables",
  description: "Production tablecn data tables, spreadsheet data grids, and CRUD workspaces on TanStack Table v9.",
  items: [
    mkItem("tablecn-data-table", "tablecn Data Table", "Faceted filters with counts, slider range, date filter, multi-column sort, view options, bulk action bar, and CSV export.", "src/showcase/tables/tablecn-data-table.tsx", [
      mkDemo("tablecn-data-table", "showcase/tables#tablecn-data-table"),
    ]),
    mkItem("tablecn-data-grid", "tablecn Data Grid", "Spreadsheet-grade keyboard-navigable Data Grid with inline cell editing, row heights, search, and TSV clipboard copy.", "src/showcase/tables/tablecn-data-grid.tsx", [
      mkDemo("tablecn-data-grid", "showcase/tables#tablecn-data-grid"),
    ]),
    mkItem("pro-data-table", "Pro Data Table", "TanStack Table v9 with drag column reorder, drag resize, column pinning, header menus, and CSV export.", "src/primitives/data-table/pro-data-table.tsx", [
      mkDemo("primitive-pro-data-table", "primitives/pro-data-table#demo"),
    ]),
    mkItem("pro-data-table-crud", "CRUD Inventory Table", "Full CRUD inventory table with bulk delete, add modal, and live search.", "src/showcase/blocks/pro-data-table-crud.tsx", [
      mkDemo("block-pro-data-table-crud", "showcase/blocks#pro-data-table-crud"),
    ]),
  ],
}

// ---------------------------------------------------------------------------
// Charts Group — Hierarchically Grouped by OG Vendor -> Chart Type
// ---------------------------------------------------------------------------

function buildChartsGroup(upstreamCharts: CatalogGroup): StudioGroup {
  const allChartsPage = upstreamCharts.items.find((i) => i.name === "all")!
  const shadcnUpstream = upstreamCharts.items.filter((i) => i.name !== "all")

  const byPrefix = (prefix: string) => shadcnUpstream.filter((i) => i.name.startsWith(prefix))

  const shadcnAdv = {
    stream: mkItem("shadcn-stream", "Streamgraph", "Organic silhouette flow chart across surfaces.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-stream", "showcase/charts/shadcn-adv#stream")]),
    diverging: mkItem("shadcn-diverging", "Diverging Bar", "Centered positive vs negative sentiment balance chart.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-diverging", "showcase/charts/shadcn-adv#diverging")]),
    marimekko: mkItem("shadcn-marimekko", "Marimekko Mosaic", "Variable-width stacked mosaic encoding market size & mix.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-marimekko", "showcase/charts/shadcn-adv#marimekko")]),
    waffle: mkItem("shadcn-waffle", "Waffle Grid", "10×10 unit grid for proportional plan composition.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-waffle", "showcase/charts/shadcn-adv#waffle")]),
    funnel: mkItem("shadcn-funnel", "Funnel", "Stage-by-stage conversion retention funnel.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-funnel", "showcase/charts/shadcn-adv#funnel")]),
    gantt: mkItem("shadcn-gantt", "Gantt Timeline", "Milestone schedule bars with completion progress.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-gantt", "showcase/charts/shadcn-adv#gantt")]),
    liveLine: mkItem("shadcn-live-line", "Live Streaming Line", "Real-time streaming line chart with Pause/Resume controls.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-live-line", "showcase/charts/shadcn-adv#live-line")]),
    composed: mkItem("shadcn-composed", "Composed Chart", "Layered bars, area baseline, and trend line.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-composed", "showcase/charts/shadcn-adv#composed")]),
    candlestick: mkItem("shadcn-candlestick", "Candlestick OHLC", "Interactive financial OHLC candles with hover readout.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-candlestick", "showcase/charts/shadcn-adv#candlestick")]),
    scatter: mkItem("shadcn-scatter", "Scatter Plot", "Multi-series bubble scatter chart.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-scatter", "showcase/charts/shadcn-adv#scatter")]),
    density: mkItem("shadcn-density", "Density Estimate", "Kernel density bimodal distribution curves.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-density", "showcase/charts/shadcn-adv#density")]),
    hexbin: mkItem("shadcn-hexbin", "Hexbin Density", "Interactive hexagonal spatial aggregation grid.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-hexbin", "showcase/charts/shadcn-adv#hexbin")]),
    ridgeline: mkItem("shadcn-ridgeline", "Ridgeline Joyplot", "Overlapping profile shifts across quarters.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-ridgeline", "showcase/charts/shadcn-adv#ridgeline")]),
    vectorField: mkItem("shadcn-vector-field", "Vector Field", "Interactive directional flow arrow field.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-vector-field", "showcase/charts/shadcn-adv#vector-field")]),
    treemap: mkItem("shadcn-treemap", "Treemap", "Proportional module footprint treemap.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-treemap", "showcase/charts/shadcn-adv#treemap")]),
    radial: mkItem("shadcn-radial", "Radial Rings", "Multi-ring SLA progress radial chart.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-radial", "showcase/charts/shadcn-adv#radial")]),
    choropleth: mkItem("shadcn-choropleth", "Choropleth Map", "Interactive regional intensity choropleth map.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-choropleth", "showcase/charts/shadcn-adv#choropleth")]),
    globe: mkItem("shadcn-globe", "Interactive Globe", "Orthographic rotating 3D edge network globe.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-globe", "showcase/charts/shadcn-adv#globe")]),
    routeMap: mkItem("shadcn-route-map", "Route Map", "Geodesic flight & edge latency route map.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-route-map", "showcase/charts/shadcn-adv#route-map")]),
    bubbleMap: mkItem("shadcn-bubble-map", "Bubble Map", "Proportional symbol deployment bubble map.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-bubble-map", "showcase/charts/shadcn-adv#bubble-map")]),
  }

  // Vendor 1: shadcn Charts (grouped by chart TYPE)
  const shadcnSubgroup: CatalogSubgroup = {
    id: "vendor-shadcn",
    title: "shadcn Charts",
    subgroups: [
      { id: "shadcn-area", title: "Area", items: [...byPrefix("chart-area-"), shadcnAdv.stream] },
      { id: "shadcn-bar", title: "Bar", items: [...byPrefix("chart-bar-"), shadcnAdv.diverging, shadcnAdv.marimekko, shadcnAdv.waffle, shadcnAdv.funnel, shadcnAdv.gantt] },
      { id: "shadcn-line", title: "Line", items: [...byPrefix("chart-line-"), shadcnAdv.liveLine] },
      { id: "shadcn-composed", title: "Composed & Financial", items: [shadcnAdv.composed, shadcnAdv.candlestick] },
      { id: "shadcn-scatter-dist", title: "Scatter & Distribution", items: [shadcnAdv.scatter, shadcnAdv.density, shadcnAdv.hexbin, shadcnAdv.ridgeline, shadcnAdv.vectorField] },
      { id: "shadcn-pie", title: "Pie & Hierarchy", items: [...byPrefix("chart-pie-"), shadcnAdv.treemap] },
      { id: "shadcn-radar", title: "Radar", items: byPrefix("chart-radar-") },
      { id: "shadcn-radial", title: "Radial", items: [...byPrefix("chart-radial-"), shadcnAdv.radial] },
      { id: "shadcn-geo", title: "Geo & Maps", items: [shadcnAdv.choropleth, shadcnAdv.globe, shadcnAdv.routeMap, shadcnAdv.bubbleMap] },
      { id: "shadcn-tooltip", title: "Tooltip", items: byPrefix("chart-tooltip-") },
    ],
  }

  // Vendor 2: EvilCharts (COMBINED Recharts + ECharts under ONE vendor, grouped by chart TYPE)
  const evilSubgroup: CatalogSubgroup = {
    id: "vendor-evilcharts",
    title: "EvilCharts",
    subgroups: [
      {
        id: "evil-area",
        title: "Area",
        items: [
          mkItem("evil-area-suite", "Area (Recharts + ECharts)", "Stacked gradient, hatched, dotted, and animated dashed area charts across Recharts and ECharts.", "src/showcase/charts/evilcharts-variants.tsx", [
            mkDemo("evil-recharts-area", "showcase/charts/evilcharts-recharts#area"),
            mkDemo("evil-echarts-area", "showcase/charts/evilcharts-echarts#area"),
            mkDemo("evil-area-hatched", "showcase/charts/evilcharts-variants#area-hatched"),
            mkDemo("evil-area-dashed-bump", "showcase/charts/evilcharts-variants#area-dashed-bump"),
          ], "grid"),
        ],
      },
      {
        id: "evil-bar",
        title: "Bar",
        items: [
          mkItem("evil-bar-suite", "Bar (Recharts + ECharts)", "Default, hatched, duotone, gradient stacked, and horizontal striped bars across Recharts and ECharts.", "src/showcase/charts/evilcharts-variants.tsx", [
            mkDemo("evil-recharts-bar", "showcase/charts/evilcharts-recharts#bar"),
            mkDemo("evil-echarts-bar", "showcase/charts/evilcharts-echarts#bar"),
            mkDemo("evil-bar-hatched", "showcase/charts/evilcharts-variants#bar-hatched"),
            mkDemo("evil-bar-glowing-stacked", "showcase/charts/evilcharts-variants#bar-glowing-stacked"),
            mkDemo("evil-bar-horizontal-striped", "showcase/charts/evilcharts-variants#bar-horizontal-striped"),
          ], "grid"),
        ],
      },
      {
        id: "evil-line",
        title: "Line",
        items: [
          mkItem("evil-line-suite", "Line (Recharts + ECharts)", "Solid, animated dashed, ping dot, and frosted tooltip lines across Recharts and ECharts.", "src/showcase/charts/evilcharts-variants.tsx", [
            mkDemo("evil-recharts-line", "showcase/charts/evilcharts-recharts#line"),
            mkDemo("evil-echarts-line", "showcase/charts/evilcharts-echarts#line"),
            mkDemo("evil-line-animated-dashed", "showcase/charts/evilcharts-variants#line-animated-dashed"),
            mkDemo("evil-line-step-echarts", "showcase/charts/evilcharts-variants#line-step-echarts"),
          ], "grid"),
        ],
      },
      {
        id: "evil-composed",
        title: "Composed",
        items: [
          mkItem("evil-composed-suite", "Composed (Recharts + ECharts)", "Revenue bars paired with profit lines in default, hatched, and duotone variants.", "src/showcase/charts/evilcharts-variants.tsx", [
            mkDemo("evil-recharts-composed", "showcase/charts/evilcharts-recharts#composed"),
            mkDemo("evil-echarts-composed", "showcase/charts/evilcharts-echarts#composed"),
            mkDemo("evil-composed-hatched", "showcase/charts/evilcharts-variants#composed-hatched"),
            mkDemo("evil-composed-duotone-echarts", "showcase/charts/evilcharts-variants#composed-duotone-echarts"),
          ], "grid"),
        ],
      },
      {
        id: "evil-pie",
        title: "Pie & Donut",
        items: [
          mkItem("evil-pie-suite", "Pie & Donut (Recharts + ECharts)", "Solid pie and padded rounded donuts across Recharts and ECharts.", "src/showcase/charts/evilcharts-variants.tsx", [
            mkDemo("evil-recharts-pie", "showcase/charts/evilcharts-recharts#pie"),
            mkDemo("evil-echarts-pie", "showcase/charts/evilcharts-echarts#pie"),
            mkDemo("evil-pie-donut-padded", "showcase/charts/evilcharts-variants#pie-donut-padded"),
            mkDemo("evil-pie-donut-echarts", "showcase/charts/evilcharts-variants#pie-donut-echarts"),
          ], "grid"),
        ],
      },
      {
        id: "evil-radar",
        title: "Radar",
        items: [
          mkItem("evil-radar-suite", "Radar (Recharts + ECharts)", "Filled polygon, circle grid, and lines-only radar charts across both engines.", "src/showcase/charts/evilcharts-variants.tsx", [
            mkDemo("evil-recharts-radar", "showcase/charts/evilcharts-recharts#radar"),
            mkDemo("evil-echarts-radar", "showcase/charts/evilcharts-echarts#radar"),
            mkDemo("evil-radar-lines", "showcase/charts/evilcharts-variants#radar-lines"),
            mkDemo("evil-radar-circle-echarts", "showcase/charts/evilcharts-variants#radar-circle-echarts"),
          ], "grid"),
        ],
      },
      {
        id: "evil-radial",
        title: "Radial",
        items: [
          mkItem("evil-radial-suite", "Radial (Recharts + ECharts)", "Full concentric and semi-gauge radial bars across Recharts and ECharts.", "src/showcase/charts/evilcharts-variants.tsx", [
            mkDemo("evil-recharts-radial", "showcase/charts/evilcharts-recharts#radial"),
            mkDemo("evil-echarts-radial", "showcase/charts/evilcharts-echarts#radial"),
            mkDemo("evil-radial-semi", "showcase/charts/evilcharts-variants#radial-semi"),
            mkDemo("evil-radial-semi-echarts", "showcase/charts/evilcharts-variants#radial-semi-echarts"),
          ], "grid"),
        ],
      },
      {
        id: "evil-heatmap",
        title: "Heatmap",
        items: [
          mkItem("evil-heatmap-suite", "Heatmap (Recharts + ECharts)", "Contribution calendars and rounded workout grids across both engines.", "src/showcase/charts/evilcharts-variants.tsx", [
            mkDemo("evil-recharts-heatmap", "showcase/charts/evilcharts-recharts#heatmap"),
            mkDemo("evil-echarts-heatmap", "showcase/charts/evilcharts-echarts#heatmap"),
            mkDemo("evil-heatmap-rounded", "showcase/charts/evilcharts-variants#heatmap-rounded"),
          ], "grid"),
        ],
      },
      {
        id: "evil-sankey",
        title: "Sankey",
        items: [
          mkItem("evil-sankey-suite", "Sankey (Recharts + ECharts)", "Source-colored, gradient, and solid link flow diagrams across Recharts and ECharts.", "src/showcase/charts/evilcharts-variants.tsx", [
            mkDemo("evil-recharts-sankey", "showcase/charts/evilcharts-recharts#sankey"),
            mkDemo("evil-echarts-sankey", "showcase/charts/evilcharts-echarts#sankey"),
            mkDemo("evil-sankey-gradient", "showcase/charts/evilcharts-variants#sankey-gradient"),
            mkDemo("evil-sankey-solid-echarts", "showcase/charts/evilcharts-variants#sankey-solid-echarts"),
          ], "grid"),
        ],
      },
    ],
  }

  // Vendor 3: TanStack Charts (complete suite grouped by chart TYPE)
  const tanstackSubgroup: CatalogSubgroup = {
    id: "vendor-tanstack",
    title: "TanStack Charts",
    subgroups: [
      {
        id: "ts-area-line",
        title: "Area & Line",
        items: [
          mkItem("tanstack-area-line", "Area, Multi-Series, Difference & Step", "Area, interactive Line/Stacked/Share switcher, Difference area, and Step line with SLA rule.", "src/showcase/charts/tanstack-charts.tsx", [
            mkDemo("tanstack-area", "showcase/charts/tanstack#area"),
            mkDemo("tanstack-multi-series", "showcase/charts/tanstack#multi-series"),
            mkDemo("tanstack-difference", "showcase/charts/tanstack#difference"),
            mkDemo("tanstack-step-line", "showcase/charts/tanstack#step-line"),
          ], "grid"),
        ],
      },
      {
        id: "ts-bar",
        title: "Bar & Waterfall",
        items: [
          mkItem("tanstack-bar", "Grouped, Horizontal & Waterfall", "Grouped ARR bars, horizontal latency rankings, and MRR waterfall bridge.", "src/showcase/charts/tanstack-charts.tsx", [
            mkDemo("tanstack-grouped-bar", "showcase/charts/tanstack#grouped-bar"),
            mkDemo("tanstack-horizontal-bar", "showcase/charts/tanstack#horizontal-bar"),
            mkDemo("tanstack-waterfall", "showcase/charts/tanstack#waterfall"),
          ], "grid"),
        ],
      },
      {
        id: "ts-scatter-vector",
        title: "Scatter & Vector",
        items: [
          mkItem("tanstack-scatter-vector", "Scatter Regression & Vector Field", "Multi-cluster scatter with 95% CI linear regression and directional flow vector field.", "src/showcase/charts/tanstack-charts.tsx", [
            mkDemo("tanstack-scatter-regression", "showcase/charts/tanstack#scatter-regression"),
            mkDemo("tanstack-vector-field", "showcase/charts/tanstack#vector-field"),
          ], "grid"),
        ],
      },
      {
        id: "ts-distribution",
        title: "Distribution",
        items: [
          mkItem("tanstack-distribution", "Histogram, Box, Violin, Ridgeline & Waffle", "Statistical distribution encodings powered by native TanStack Charts marks.", "src/showcase/charts/tanstack-charts.tsx", [
            mkDemo("tanstack-histogram", "showcase/charts/tanstack#histogram"),
            mkDemo("tanstack-boxplot", "showcase/charts/tanstack#boxplot"),
            mkDemo("tanstack-violin", "showcase/charts/tanstack#violin"),
            mkDemo("tanstack-ridgeline", "showcase/charts/tanstack#ridgeline"),
            mkDemo("tanstack-waffle", "showcase/charts/tanstack#waffle"),
          ], "grid"),
        ],
      },
      {
        id: "ts-spatial",
        title: "Spatial & Density",
        items: [
          mkItem("tanstack-spatial", "Hexbin, Density Contour & Voronoi", "Screen-space spatial aggregation, kernel density contours, and Voronoi tessellation.", "src/showcase/charts/tanstack-charts.tsx", [
            mkDemo("tanstack-hexbin", "showcase/charts/tanstack#hexbin"),
            mkDemo("tanstack-density", "showcase/charts/tanstack#density"),
            mkDemo("tanstack-voronoi", "showcase/charts/tanstack#voronoi"),
          ], "grid"),
        ],
      },
      {
        id: "ts-hierarchy",
        title: "Hierarchy & Flow",
        items: [
          mkItem("tanstack-hierarchy", "Treemap, Sunburst & Sankey", "Hierarchical tiling, radial sunburst partitioning, and Sankey flow layout.", "src/showcase/charts/tanstack-charts.tsx", [
            mkDemo("tanstack-treemap", "showcase/charts/tanstack#treemap"),
            mkDemo("tanstack-sunburst", "showcase/charts/tanstack#sunburst"),
            mkDemo("tanstack-sankey", "showcase/charts/tanstack#sankey"),
          ], "grid"),
        ],
      },
      {
        id: "ts-polar",
        title: "Polar & Radar",
        items: [
          mkItem("tanstack-polar", "Pie/Donut, Radial Bar & Radar", "Opt-in polar coordinate container with pie, rose radial bars, and polygon radar.", "src/showcase/charts/tanstack-charts.tsx", [
            mkDemo("tanstack-polar-pie", "showcase/charts/tanstack#polar-pie"),
            mkDemo("tanstack-radial-bar", "showcase/charts/tanstack#radial-bar"),
            mkDemo("tanstack-polar-radar", "showcase/charts/tanstack#polar-radar"),
          ], "grid"),
        ],
      },
      {
        id: "ts-financial",
        title: "Financial & Timeline",
        items: [
          mkItem("tanstack-financial", "Candlestick OHLC & Gantt Timeline", "Financial OHLC candlesticks and interval Gantt sprint schedules.", "src/showcase/charts/tanstack-charts.tsx", [
            mkDemo("tanstack-candlestick", "showcase/charts/tanstack#candlestick"),
            mkDemo("tanstack-gantt", "showcase/charts/tanstack#gantt"),
          ], "grid"),
        ],
      },
    ],
  }

  const subgroups = [shadcnSubgroup, evilSubgroup, tanstackSubgroup]
  return {
    id: "charts",
    title: "Charts",
    description: "Complete multi-engine charts grouped by vendor (shadcn, EvilCharts, TanStack) and chart type.",
    subgroups,
    items: [allChartsPage, ...collectItems(subgroups)],
  }
}

// ---------------------------------------------------------------------------
// Dedicated AI Group (all AI primitives & workspaces organized together)
// ---------------------------------------------------------------------------

const aiSubgroups: CatalogSubgroup[] = [
  {
    id: "ai-conversation",
    title: "Conversation & Messaging",
    items: [
      mkItem("ai-chat-workspace", "AI Chat Workspace", "Multi-thread AI chat workspace with collapsible reasoning steps, artifact cards, and prompt composer.", "src/showcase/blocks/ai-chat-workspace.tsx", [mkDemo("block-ai-chat-workspace", "showcase/blocks#ai-chat-workspace")]),
      mkItem("ai-chat-primitives", "AI Chat Primitives", "Framework-agnostic conversation stream, collapsible reasoning trace, artifact card, and prompt composer.", "src/primitives/ai/ai-chat-primitives.tsx", [mkDemo("primitive-ai-chat", "primitives/ai-chat#demo")]),
      mkItem("ai-chat-bubble-scroller", "Chat, Message, Bubble & Scroller", "Interactive message bubbles with auto-scroll and jump-to-latest scroller.", "src/showcase/ai/ai-conversation.tsx", [mkDemo("ai-chat-bubble", "showcase/ai#chat-bubble-scroller")]),
      mkItem("ai-branch-prompt", "Branch, Prompt, Suggestions & Attachments", "Message branching switcher, suggestion chips, and multi-file attachment composer.", "src/showcase/ai/ai-conversation.tsx", [mkDemo("ai-branch-prompt", "showcase/ai#branch-prompt-attachments")]),
      mkItem("ai-citations-sources", "Inline Citations, Sources & Open In Chat", "Interactive superscript citation popovers, collapsible sources list, and external chat launchers.", "src/showcase/ai/ai-conversation.tsx", [mkDemo("ai-citations", "showcase/ai#citations-sources")]),
    ],
  },
  {
    id: "ai-agents",
    title: "Agents & Reasoning",
    items: [
      mkItem("ai-agent-persona-context", "Agent, Subagent, Persona & Context", "Agent persona switcher, live subagent status list, context window meter, and checkpoint marker.", "src/showcase/ai/ai-agents-reasoning.tsx", [mkDemo("ai-agent-persona", "showcase/ai#agent-persona-context")]),
      mkItem("ai-reasoning-plan-queue", "Chain of Thought, Reasoning, Plan & Queue", "Collapsible reasoning trace paired with interactive task checklist and follow-up queue.", "src/showcase/ai/ai-agents-reasoning.tsx", [mkDemo("ai-reasoning-plan", "showcase/ai#reasoning-plan-queue")]),
      mkItem("ai-tool-trace-confirmation", "Tool, Trace & Approval Confirmation", "Tool execution span waterfall trace and human-in-the-loop approval confirmation gate.", "src/showcase/ai/ai-agents-reasoning.tsx", [mkDemo("ai-tool-trace", "showcase/ai#tool-trace-confirmation")]),
    ],
  },
  {
    id: "ai-developer",
    title: "Developer & Sandbox",
    items: [
      mkItem("ai-artifact-sandbox", "Artifact, Code Block, Sandbox & Web Preview", "Live artifact switcher with preview/code tabs, sandbox execution counter, and copy.", "src/showcase/ai/ai-developer-sandbox.tsx", [mkDemo("ai-artifact-sandbox", "showcase/ai#artifact-sandbox")]),
      mkItem("ai-dev-metadata", "Commit, Env Vars, Package Info & Schema", "Diff summary card, masked environment variables, package metadata, file tree, and schema contract.", "src/showcase/ai/ai-developer-sandbox.tsx", [mkDemo("ai-dev-metadata", "showcase/ai#dev-metadata")]),
      mkItem("ai-diagnostics-tests", "Stack Trace, Terminal & Test Results", "Formatted terminal output, clickable stack trace, and pass/fail test suite results.", "src/showcase/ai/ai-developer-sandbox.tsx", [mkDemo("ai-diagnostics-tests", "showcase/ai#diagnostics-tests")]),
    ],
  },
  {
    id: "ai-voice-media",
    title: "Voice & Media",
    items: [
      mkItem("ai-voice-selectors", "Model, Voice, Mic Selectors & Speech Input", "Zero-chevron AI model/voice/mic selectors with animated speech capture and live transcription.", "src/showcase/ai/ai-voice-media.tsx", [mkDemo("ai-voice-selectors", "showcase/ai#voice-selectors")]),
      mkItem("ai-audio-image", "Audio Player & Generated Image", "Interactive audio briefing player and seed-regenerating AI image preview.", "src/showcase/ai/ai-voice-media.tsx", [mkDemo("ai-audio-image", "showcase/ai#audio-generated-image")]),
    ],
  },
]

const aiGroup: StudioGroup = {
  id: "ai",
  title: "AI",
  description: "Dedicated AI UI suite organizing all 45+ conversation, agent, reasoning, sandbox, and voice components.",
  subgroups: aiSubgroups,
  items: collectItems(aiSubgroups),
}

// ---------------------------------------------------------------------------
// Motion Primitives Group (jamesnavinhill/motion-primitives)
// ---------------------------------------------------------------------------

const motionSubgroups: CatalogSubgroup[] = [
  {
    id: "motion-text",
    title: "Text & Numbers",
    items: [
      mkItem("motion-text-effects", "Text Effect, Loop, Scramble & Morph", "Per-word blur reveal, vertical text loop, cipher scramble, and shimmer morph.", "src/showcase/motion/motion-primitives.tsx", [mkDemo("mp-text-effects", "showcase/motion#text-effects")]),
      mkItem("motion-numbers-spinning", "Sliding Number & Spinning Text", "Spring digit ticker and orbital circular typography stamp.", "src/showcase/motion/motion-primitives.tsx", [mkDemo("mp-numbers-spinning", "showcase/motion#numbers-spinning")]),
    ],
  },
  {
    id: "motion-surfaces",
    title: "Interactive & Surfaces",
    items: [
      mkItem("motion-interactive-surfaces", "Animated Background, Spotlight, Tilt, Magnetic & Dock", "Shared-layout tabs, pointer spotlight, 3D tilt, magnetic button, and magnifying Dock.", "src/showcase/motion/motion-primitives.tsx", [mkDemo("mp-interactive-surfaces", "showcase/motion#interactive-surfaces")]),
      mkItem("motion-layout-primitives", "Transition Panel, Dynamic Toolbar, Compare & Morph Dialog", "Directional transition panels, spring search toolbar, split image comparison, and morphing dialog.", "src/showcase/motion/motion-primitives.tsx", [mkDemo("mp-layout-primitives", "showcase/motion#layout-primitives")]),
    ],
  },
]

const motionGroup: StudioGroup = {
  id: "motion",
  title: "Motion",
  description: "Robust, simple-defaults motion primitives built on Framer Motion and ThemeParams.",
  subgroups: motionSubgroups,
  items: collectItems(motionSubgroups),
}

// ---------------------------------------------------------------------------
// Backgrounds Group (all 11 shadcn.io animated/procedural backgrounds)
// ---------------------------------------------------------------------------

const backgroundsGroup: StudioGroup = {
  id: "backgrounds",
  title: "Backgrounds",
  description: "11 token-reactive animated and procedural backgrounds (Canvas, Aurora, Beams, Patterns, Matrix, Particles, Starfield).",
  items: [
    mkItem("background-canvas", "Background Canvas", "Composable layered background surface switcher.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-canvas", "showcase/backgrounds#background-canvas")]),
    mkItem("aurora", "Aurora", "Animated northern lights gradient ribbons.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-aurora", "showcase/backgrounds#aurora")]),
    mkItem("beams", "Beams", "Volumetric diagonal sweeping light beams.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-beams", "showcase/backgrounds#beams")]),
    mkItem("dot-pattern", "Dot Pattern", "Radial-masked architectural dot grid.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-dot-pattern", "showcase/backgrounds#dot-pattern")]),
    mkItem("fog", "Fog", "Drifting ambient mist layers.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-fog", "showcase/backgrounds#fog")]),
    mkItem("gradient", "Gradient", "Rotating fluid conic token gradient.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-gradient", "showcase/backgrounds#gradient")]),
    mkItem("grid-pattern", "Grid Pattern", "Interactive cell-highlighting grid surface.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-grid-pattern", "showcase/backgrounds#grid-pattern")]),
    mkItem("matrix", "Matrix", "Live HTML5 Canvas digital glyph rain.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-matrix", "showcase/backgrounds#matrix")]),
    mkItem("mesh-gradient", "Mesh Gradient", "Organic multi-orb flowing mesh gradient.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-mesh-gradient", "showcase/backgrounds#mesh-gradient")]),
    mkItem("particles", "Particles", "Canvas constellation network with dynamic connections.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-particles", "showcase/backgrounds#particles")]),
    mkItem("starfield", "Starfield", "3D depth-projected warp starfield with speed controls.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-starfield", "showcase/backgrounds#starfield")]),
  ],
}

// ---------------------------------------------------------------------------
// Loader & Caching
// ---------------------------------------------------------------------------

const componentCache = new Map<string, Promise<ComponentType>>()
const resolvedComponentCache = new Map<string, ComponentType>()
const sourceCache = new Map<string, Promise<string>>()

export function getCachedDemoComponent(file: string): ComponentType | undefined {
  return resolvedComponentCache.get(file)
}

export function preloadDemo(file: string): Promise<ComponentType> {
  const cached = componentCache.get(file)
  if (cached) return cached
  const loader = components[file]
  if (!loader) return Promise.reject(new Error("No mounted module for " + file))
  const promise = loader().then((loaded) => {
    const mod = loaded as Record<string, unknown>
    const named = Object.entries(mod).find(
      ([key, value]) =>
        key !== "default" &&
        /^[A-Z]/.test(key) &&
        (typeof value === "function" || (typeof value === "object" && value !== null)),
    )
    const component = (mod.default ?? named?.[1]) as ComponentType | undefined
    if (!component) throw new Error("No component export in " + file)
    resolvedComponentCache.set(file, component)
    return component
  })
  componentCache.set(file, promise)
  promise.catch(() => componentCache.delete(file))
  return promise
}

export const loadDemoComponent = preloadDemo

export function loadSource(file: string): Promise<string> {
  const cached = sourceCache.get(file)
  if (cached) return cached
  const loader = sources[file]
  const promise = loader ? loader().then((text) => String(text)) : Promise.resolve("")
  sourceCache.set(file, promise)
  promise.catch(() => sourceCache.delete(file))
  return promise
}

export function preloadDemos(files: string[], timeout = 1800) {
  if (!files.length || typeof window === "undefined") return
  const run = () => {
    for (const file of files) {
      if (!components[file] || componentCache.has(file)) continue
      void preloadDemo(file).catch(() => undefined)
    }
  }
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number }).requestIdleCallback
  if (typeof idle === "function") idle(run, { timeout })
  else window.setTimeout(run, 250)
}

export type CuratedKind = "builders" | "shells" | "icons" | "blocks" | "app-shells"
export type StudioGroup = CatalogGroup & { kind?: CuratedKind }

const rawUpstream = catalog.groups as StudioGroup[]
const upstreamComponents = rawUpstream.find((g) => g.id === "components")!
const upstreamCharts = rawUpstream.find((g) => g.id === "charts")!
const rawCurated = (curated as unknown as { groups: StudioGroup[] }).groups
const curatedById = new Map(rawCurated.map((g) => [g.id, g]))

const componentsGroup: StudioGroup = {
  ...upstreamComponents,
  items: [...upstreamComponents.items, ...extraPrimitiveItems].sort((a, b) => a.title.localeCompare(b.title)),
}

const chartsGroup = buildChartsGroup(upstreamCharts)

const baseForms = curatedById.get("forms")!
const formsSubgroups: CatalogSubgroup[] = [
  {
    id: "forms-patterns",
    title: "Forms",
    items: [
      ...baseForms.items.filter((i) => i.name !== "form-hooks"),
      mkItem("form-with-checkbox", "Form with Checkbox", "Multi-select module checklist form with live submission summary.", "src/showcase/examples/forms-tabs-accordions.tsx", [mkDemo("ex-form-checkbox", "showcase/examples#form-with-checkbox")]),
      mkItem("form-with-mixed-controls", "Form with Mixed Controls", "Combined input, select, switch, and checkbox workspace form.", "src/showcase/examples/forms-tabs-accordions.tsx", [mkDemo("ex-form-mixed", "showcase/examples#form-with-mixed-controls")]),
      mkItem("form-with-radio-buttons", "Form with Radio Buttons", "Radio button notification cadence selector.", "src/showcase/examples/forms-tabs-accordions.tsx", [mkDemo("ex-form-radio", "showcase/examples#form-with-radio-buttons")]),
      mkItem("form-with-switch", "Form with Switch", "Toggle switches panel for studio preferences.", "src/showcase/examples/forms-tabs-accordions.tsx", [mkDemo("ex-form-switch", "showcase/examples#form-with-switch")]),
    ],
  },
  {
    id: "hooks-library",
    title: "Hooks (All 35 Free)",
    items: [
      ...baseForms.items.filter((i) => i.name === "form-hooks"),
      mkItem("hooks-state-storage", "State & Storage Hooks", "useBoolean, useToggle, useCounter, useStep, useMap, useLocalStorage, useReadLocalStorage, useSessionStorage.", "src/showcase/hooks/shadcn-hooks.ts", [mkDemo("hooks-state-storage", "showcase/hooks#state-storage")]),
      mkItem("hooks-timing-debounce", "Timing & Debounce Hooks", "useCountdown, useInterval, useTimeout, useDebounceValue, useDebounceCallback.", "src/showcase/hooks/shadcn-hooks.ts", [mkDemo("hooks-timing-debounce", "showcase/hooks#timing-debounce")]),
      mkItem("hooks-dom-viewport", "DOM & Viewport Hooks", "useHover, useMousePosition, useClickAnywhere, useOnClickOutside, useEventListener, useResizeObserver, useIntersectionObserver, useWindowSize, useScreen, useMediaQuery, useIsMobile.", "src/showcase/hooks/shadcn-hooks.ts", [mkDemo("hooks-dom-viewport", "showcase/hooks#dom-viewport")]),
      mkItem("hooks-browser-lifecycle", "Browser & Lifecycle Hooks", "useCopyToClipboard, useDocumentTitle, useDarkMode, useTernaryDarkMode, useIsClient, useIsMounted, useIsomorphicLayoutEffect, useEventCallback, useScrollLock, useScript, useUnmount.", "src/showcase/hooks/shadcn-hooks.ts", [mkDemo("hooks-browser-lifecycle", "showcase/hooks#browser-lifecycle")]),
    ],
  },
]

const formsGroup: StudioGroup = {
  ...baseForms,
  subgroups: formsSubgroups,
  items: collectItems(formsSubgroups),
}

const baseBlocks = curatedById.get("blocks")!
const galleryItems: CatalogItem[] = [
  mkItem("gallery-carousel-3d", "Gallery Carousel 3D", "3D perspective prism carousel gallery.", "src/showcase/blocks/gallery-blocks.tsx", [mkDemo("block-gallery-3d", "showcase/blocks#gallery-carousel-3d")]),
  mkItem("gallery-carousel-vertical", "Gallery Carousel Vertical", "Vertical thumbnail rail and stage carousel.", "src/showcase/blocks/gallery-blocks.tsx", [mkDemo("block-gallery-vertical", "showcase/blocks#gallery-carousel-vertical")]),
  mkItem("gallery-app-screens", "Gallery App Screens", "Device-framed interactive app screens showcase.", "src/showcase/blocks/gallery-blocks.tsx", [mkDemo("block-gallery-apps", "showcase/blocks#gallery-app-screens")]),
  mkItem("gallery-carousel", "Gallery Carousel", "Horizontal slide gallery with autoplay and pagination indicators.", "src/showcase/blocks/gallery-blocks.tsx", [mkDemo("block-gallery-carousel", "showcase/blocks#gallery-carousel")]),
  mkItem("gallery-coverflow", "Gallery Coverflow", "Classic 3D perspective Coverflow gallery.", "src/showcase/blocks/gallery-blocks.tsx", [mkDemo("block-gallery-coverflow", "showcase/blocks#gallery-coverflow")]),
]

const blocksGroup: StudioGroup = {
  ...baseBlocks,
  items: [
    ...baseBlocks.items.filter((i) => i.name !== "ai-chat-workspace" && i.name !== "pro-data-table-crud"),
    ...galleryItems,
  ],
}

const buildersGroup = curatedById.get("builders")!
const shellsGroup = curatedById.get("shells")!
const appsGroup = curatedById.get("apps")!
const iconsGroup = curatedById.get("icons")!

/**
 * Logical progression & priority ordering — Builders FIRST above all other catalog groups.
 */
export const groups: StudioGroup[] = [
  buildersGroup,
  componentsGroup,
  tablesGroup,
  chartsGroup,
  aiGroup,
  motionGroup,
  backgroundsGroup,
  formsGroup,
  blocksGroup,
  shellsGroup,
  appsGroup,
  iconsGroup,
]
