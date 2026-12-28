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

// Data Tables
const loadTablecnDataTable = () => import("./tables/tablecn-data-table")
const loadTablecnDataGrid = () => import("./tables/tablecn-data-grid")

// AI Suite
const loadAiConversation = () => import("./ai/ai-conversation")
const loadAiAgentsReasoning = () => import("./ai/ai-agents-reasoning")
const loadAiDeveloperSandbox = () => import("./ai/ai-developer-sandbox")
const loadAiVoiceMedia = () => import("./ai/ai-voice-media")
const loadAiChatPrimitives = () => import("../primitives/ai/ai-chat-primitives")
const loadAiChatWorkspace = () => import("./blocks/ai-chat-workspace")

// ASCII Suite
const loadAsciiShowcase = () => import("./ascii/AsciiShowcase")

// Motion & Backgrounds
const loadMotionPrimitives = () => import("./motion/motion-primitives")
const loadPadelTemplate = () => import("./templates/padel-club")
const loadHiveTemplate = () => import("./templates/hive")
const loadRelayTemplate = () => import("./templates/relay")
const loadMorphTemplate = () => import("./templates/morph")
const loadMorrowTemplate = () => import("./templates/morrow")
const loadWeddingTemplate = () => import("./templates/wedding")
const loadFinTemplate = () => import("./templates/fin")
const loadMuchoTemplate = () => import("./templates/mucho")
const loadListeningRoomTemplate = () => import("./templates/listening-room")
const loadTerminalTemplate = () => import("./templates/terminal")
const loadFormaTemplate = () => import("./templates/forma")
const loadAmberTemplate = () => import("./templates/amber")
const loadStubworkTemplate = () => import("./templates/stubwork")
const loadDentaoTemplate = () => import("./templates/dentao")
const loadAlbaTemplate = () => import("./templates/alba")
const loadSterlingTemplate = () => import("./templates/sterling")
const loadKalmoTemplate = () => import("./templates/kalmo")
const loadTemplatesHub = () => import("./templates/catalog-hub")
const loadHarvestedComponents = () => import("./templates/harvested-components")
const loadBackgrounds = () => import("./backgrounds/backgrounds-suite")

// Forms, Hooks, Examples, Alerts, UI Effects, Galleries, Missing Demos
const loadFormsDemos = () => import("./forms/forms-demos")
const loadHooksDemos = () => import("./hooks/hooks-demos")
const loadInputsDropdowns = () => import("./examples/inputs-dropdowns")
const loadFormsTabsAccordions = () => import("./examples/forms-tabs-accordions")
const loadAlertsSuite = () => import("./examples/alerts-suite")
const loadUiEffects = () => import("./examples/ui-effects")
const loadMissingDemos = () => import("./examples/missing-component-demos")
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

// BoardUI-inspired Suites
const loadBoardInputs = () => import("./boardui/core-inputs")
const loadBoardFeedbackActions = () => import("./boardui/core-feedback-actions")
const loadBoardAi = () => import("./boardui/ai-suite")
const loadBoardApplication = () => import("./boardui/application-suite")
const loadTypographyShowcase = () => import("./typography/TypographyShowcase")

const curatedComponents: Record<string, Loader> = {
  // Missing upstream demos (Direction + Sonner)
  "showcase/examples#direction": pickExport(loadMissingDemos, "DirectionDemo"),
  "showcase/examples#sonner": pickExport(loadMissingDemos, "SonnerDemo"),

  // EvilCharts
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

  // TanStack Charts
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

  // shadcn Advanced & Geo Charts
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

  // Data Tables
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

  // ASCII Suite
  "showcase/ascii#scenes": pickExport(loadAsciiShowcase, "AsciiScenesShowcase"),
  "showcase/ascii#components": pickExport(loadAsciiShowcase, "AsciiComponentsShowcase"),
  "showcase/ascii#charts": pickExport(loadAsciiShowcase, "AsciiChartsShowcase"),
  "showcase/ascii#logos": pickExport(loadAsciiShowcase, "AsciiLogosShowcase"),
  "showcase/ascii#generative": pickExport(loadAsciiShowcase, "AsciiGenerativeShowcase"),

  // Motion Primitives
  "showcase/motion#text-effects": pickExport(loadMotionPrimitives, "MotionTextEffectsDemo"),
  "showcase/motion#numbers-spinning": pickExport(loadMotionPrimitives, "MotionNumbersSpinningDemo"),
  "showcase/motion#interactive-surfaces": pickExport(loadMotionPrimitives, "MotionInteractiveSurfacesDemo"),
  "showcase/motion#layout-primitives": pickExport(loadMotionPrimitives, "MotionLayoutPrimitivesDemo"),

  // Templates
  "showcase/templates#catalog-hub": pickExport(loadTemplatesHub, "TemplatesCatalogHubDemo"),
  "showcase/templates#harvested-components": pickExport(loadHarvestedComponents, "HarvestedComponentsDemo"),
  "showcase/templates#padel-club": pickExport(loadPadelTemplate, "PadelClubTemplateDemo"),
  "showcase/templates#hive": pickExport(loadHiveTemplate, "HiveTemplateDemo"),
  "showcase/templates#relay": pickExport(loadRelayTemplate, "RelayTemplateDemo"),
  "showcase/templates#morph": pickExport(loadMorphTemplate, "MorphTemplateDemo"),
  "showcase/templates#morrow": pickExport(loadMorrowTemplate, "MorrowTemplateDemo"),
  "showcase/templates#wedding": pickExport(loadWeddingTemplate, "WeddingTemplateDemo"),
  "showcase/templates#fin": pickExport(loadFinTemplate, "FinTemplateDemo"),
  "showcase/templates#mucho": pickExport(loadMuchoTemplate, "MuchoTemplateDemo"),
  "showcase/templates#listening-room": pickExport(loadListeningRoomTemplate, "ListeningRoomTemplateDemo"),
  "showcase/templates#terminal": pickExport(loadTerminalTemplate, "TerminalTemplateDemo"),
  "showcase/templates#forma": pickExport(loadFormaTemplate, "FormaTemplateDemo"),
  "showcase/templates#amber": pickExport(loadAmberTemplate, "AmberTemplateDemo"),
  "showcase/templates#stubwork": pickExport(loadStubworkTemplate, "StubworkTemplateDemo"),
  "showcase/templates#dentao": pickExport(loadDentaoTemplate, "DentaoTemplateDemo"),
  "showcase/templates#alba": pickExport(loadAlbaTemplate, "AlbaTemplateDemo"),
  "showcase/templates#sterling": pickExport(loadSterlingTemplate, "SterlingTemplateDemo"),
  "showcase/templates#kalmo": pickExport(loadKalmoTemplate, "KalmoTemplateDemo"),

  // Backgrounds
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

  // Examples & Effects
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

  // Developer & Media Primitives
  "primitives/media#demo": pickExport(loadMediaPrimitives, "MediaPrimitivesDemo"),
  "primitives/code-editor#demo": pickExport(loadCodeEditor, "CodeEditorDemo"),
  "primitives/file-tree#demo": pickExport(loadFileTree, "FileTreeDemo"),
  "primitives/terminal-surface#demo": pickExport(loadTerminalSurface, "TerminalSurfaceDemo"),
  "primitives/node-workflow#demo": pickExport(loadNodeWorkflowCanvas, "NodeWorkflowCanvasDemo"),
  "primitives/network-graph#demo": pickExport(loadNetworkGraph, "NetworkGraphDemo"),
  "primitives/rich-text-editor#demo": pickExport(loadRichTextEditor, "RichTextEditorDemo"),

  // Blocks & Galleries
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

  // Structural Shells
  "showcase/app-shells#sidebar": pickExport(loadStructuralShells, "SidebarApplicationShell"),
  "showcase/app-shells#inset": pickExport(loadStructuralShells, "InsetFloatingShell"),
  "showcase/app-shells#dual-rail": pickExport(loadStructuralShells, "DualRailShell"),
  "showcase/app-shells#top-nav": pickExport(loadStructuralShells, "TopNavShell"),
  "showcase/app-shells#hybrid": pickExport(loadStructuralShells, "HybridNavShell"),
  "showcase/app-shells#workstation": pickExport(loadStructuralShells, "WorkstationSplitShell"),
  "showcase/app-shells#minimal": pickExport(loadStructuralShells, "MinimalFocusShell"),

  // BoardUI-inspired Suites
  "showcase/boardui#color-picker": pickExport(loadBoardInputs, "BoardColorPickerDemo"),
  "showcase/boardui#color-picker-horizontal": pickExport(loadBoardInputs, "BoardColorPickerHorizontalDemo"),
  "showcase/boardui#tag-group": pickExport(loadBoardInputs, "BoardTagGroupDemo"),
  "showcase/boardui#time-field": pickExport(loadBoardInputs, "BoardTimeFieldDemo"),
  "showcase/boardui#token-input": pickExport(loadBoardInputs, "BoardTokenInputDemo"),
  "showcase/boardui#number-field": pickExport(loadBoardInputs, "BoardNumberFieldDemo"),
  "showcase/boardui#search-field": pickExport(loadBoardInputs, "BoardSearchFieldDemo"),
  "showcase/boardui#toast": pickExport(loadBoardFeedbackActions, "BoardToastDemo"),
  "showcase/boardui#announcement": pickExport(loadBoardFeedbackActions, "BoardAnnouncementDemo"),
  "showcase/boardui#meter": pickExport(loadBoardFeedbackActions, "BoardMeterDemo"),
  "showcase/boardui#social-buttons": pickExport(loadBoardFeedbackActions, "BoardSocialButtonsDemo"),
  "showcase/boardui#notification-center": pickExport(loadBoardFeedbackActions, "BoardNotificationCenterDemo"),
  "showcase/boardui#agent-thinking": pickExport(loadBoardAi, "BoardAgentThinkingDemo"),
  "showcase/boardui#composer-loader": pickExport(loadBoardAi, "BoardComposerLoaderDemo"),
  "showcase/boardui#composer-attachments": pickExport(loadBoardAi, "BoardComposerAttachmentsDemo"),
  "showcase/boardui#web-search": pickExport(loadBoardAi, "BoardWebSearchDemo"),
  "showcase/boardui#stat-cards": pickExport(loadBoardApplication, "BoardStatCardsDemo"),
  "showcase/boardui#auth-card": pickExport(loadBoardApplication, "BoardAuthCardDemo"),
  "showcase/boardui#sidebar": pickExport(loadBoardApplication, "BoardSidebarDemo"),
  "showcase/boardui#settings-modal": pickExport(loadBoardApplication, "BoardSettingsModalDemo"),

  // Typography Scale & Self-Hosted Font Library
  "showcase/typography#scale": pickExport(loadTypographyShowcase, "TypographyScaleDemo"),
  "showcase/typography#library": pickExport(loadTypographyShowcase, "FontLibraryBrowserDemo"),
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
const rawMissingDemos = raw(() => import("./examples/missing-component-demos.tsx?raw"))
const rawMotion = raw(() => import("./motion/motion-primitives.tsx?raw"))
const rawBackgrounds = raw(() => import("./backgrounds/backgrounds-suite.tsx?raw"))
const rawGallery = raw(() => import("./blocks/gallery-blocks.tsx?raw"))
const rawStructuralShells = raw(() => import("./app-shells/structural-shells.tsx?raw"))
const rawBoardInputs = raw(() => import("./boardui/core-inputs.tsx?raw"))
const rawBoardFeedbackActions = raw(() => import("./boardui/core-feedback-actions.tsx?raw"))
const rawBoardAi = raw(() => import("./boardui/ai-suite.tsx?raw"))
const rawBoardApplication = raw(() => import("./boardui/application-suite.tsx?raw"))
const rawTypographyShowcase = raw(() => import("./typography/TypographyShowcase.tsx?raw"))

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
  "showcase/examples#direction": rawMissingDemos,
  "showcase/examples#sonner": rawMissingDemos,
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
  "showcase/boardui#color-picker": rawBoardInputs,
  "showcase/boardui#color-picker-horizontal": rawBoardInputs,
  "showcase/boardui#tag-group": rawBoardInputs,
  "showcase/boardui#time-field": rawBoardInputs,
  "showcase/boardui#token-input": rawBoardInputs,
  "showcase/boardui#number-field": rawBoardInputs,
  "showcase/boardui#search-field": rawBoardInputs,
  "showcase/boardui#toast": rawBoardFeedbackActions,
  "showcase/boardui#announcement": rawBoardFeedbackActions,
  "showcase/boardui#meter": rawBoardFeedbackActions,
  "showcase/boardui#social-buttons": rawBoardFeedbackActions,
  "showcase/boardui#notification-center": rawBoardFeedbackActions,
  "showcase/boardui#agent-thinking": rawBoardAi,
  "showcase/boardui#composer-loader": rawBoardAi,
  "showcase/boardui#composer-attachments": rawBoardAi,
  "showcase/boardui#web-search": rawBoardAi,
  "showcase/boardui#stat-cards": rawBoardApplication,
  "showcase/boardui#auth-card": rawBoardApplication,
  "showcase/boardui#sidebar": rawBoardApplication,
  "showcase/boardui#settings-modal": rawBoardApplication,
  "showcase/typography#scale": rawTypographyShowcase,
  "showcase/typography#library": rawTypographyShowcase,
  "showcase/templates#catalog-hub": raw(() => import("./templates/catalog-hub.tsx?raw")),
  "showcase/templates#harvested-components": raw(() => import("./templates/harvested-components.tsx?raw")),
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

const CLEAN_TITLES: Record<string, string> = {
  kbd: "Keyboard Key",
  "input-otp": "One-Time Passcode",
  sonner: "Toast Notifications",
  "alert-dialog": "Alert Dialog",
  "button-group": "Button Group",
  "context-menu": "Context Menu",
  "data-table": "Data Table",
  "date-picker": "Date Picker",
  "dropdown-menu": "Dropdown Menu",
  "hover-card": "Hover Card",
  "input-group": "Input Group",
  "native-select": "Native Select",
  "navigation-menu": "Navigation Menu",
  "radio-group": "Radio Group",
  "scroll-area": "Scroll Area",
  "toggle-group": "Toggle Group",
  "aspect-ratio": "Aspect Ratio",
  "code-block": "Code Block",
  "message-scroller": "Message Scroller",
}

const AI_UPSTREAM_NAMES = new Set(["attachment", "bubble", "message", "message-scroller", "trace"])

// ---------------------------------------------------------------------------
// Component Subgroups (Industry-Standard Taxonomy)
// ---------------------------------------------------------------------------

function buildComponentsGroup(upstream: CatalogGroup): { componentsGroup: StudioGroup; aiUpstreamItems: CatalogItem[] } {
  const enrichedUpstream: CatalogItem[] = upstream.items.map((item) => {
    const title = CLEAN_TITLES[item.name] ?? item.title
    if (item.name === "direction") {
      return { ...item, title, demos: [...item.demos, mkDemo("direction-demo", "showcase/examples#direction")] }
    }
    if (item.name === "sidebar") {
      return {
        ...item,
        title: "Sidebar",
        description: "Floating navigation sidebar with smooth sliding top tabs, workspace selector, inline quick search, nested folders, and collapsible icon rail.",
        source: "src/showcase/boardui/application-suite.tsx",
        demos: [mkDemo("bui-sidebar", "showcase/boardui#sidebar")],
      }
    }
    if (item.name === "toast") {
      return {
        ...item,
        title: "Toast",
        description: "Confirm actions from anywhere in the app with stacked notifications, status icons, live countdown bars, update-in-place lifecycles, and flexible positioning.",
        source: "src/showcase/boardui/core-feedback-actions.tsx",
        demos: [mkDemo("bui-toast", "showcase/boardui#toast")],
      }
    }
    if (item.name === "typography") {
      return {
        ...item,
        title: "Typography",
        description: "Full 13-step composite type scale across four weights paired with an on-demand self-hosted library of over 250 open-licensed typefaces.",
        source: "src/showcase/typography/TypographyShowcase.tsx",
        demos: [
          mkDemo("typography-type-scale", "showcase/typography#scale"),
          mkDemo("typography-font-library", "showcase/typography#library"),
        ],
      }
    }
    return { ...item, title }
  })

  const byName = new Map(enrichedUpstream.map((i) => [i.name, i]))
  const pick = (...names: string[]) => names.map((n) => byName.get(n)).filter((i): i is CatalogItem => Boolean(i))

  const aiUpstreamItems = pick("attachment", "bubble", "message", "message-scroller", "trace")

  const extraByCategory = {
    actions: [
      mkItem("social-buttons", "Social Buttons", "Third-party authentication buttons across 24 brand marks in white, colorful, and monochrome appearances.", "src/showcase/boardui/core-feedback-actions.tsx", [
        mkDemo("bui-social-buttons", "showcase/boardui#social-buttons"),
      ]),
    ],
    inputs: [
      mkItem("color-picker", "Color Picker", "Choose a brand, label, or chart color visually in vertical or horizontal stacks with a saturation-brightness field, hue and opacity rails, slimmer format-cycling readout, presets, and popover color well.", "src/showcase/boardui/core-inputs.tsx", [
        mkDemo("bui-color-picker-vertical", "showcase/boardui#color-picker"),
        mkDemo("bui-color-picker-horizontal", "showcase/boardui#color-picker-horizontal"),
      ]),
      mkItem("number-field", "Number Field", "Locale-formatted numeric input with increment and decrement steppers, keyboard arrows, and currency or percentage formatting.", "src/showcase/boardui/core-inputs.tsx", [
        mkDemo("bui-number-field", "showcase/boardui#number-field"),
      ]),
      mkItem("search-field", "Search Field", "Pill and rounded query input with animated clear control, loading spinner state, Escape dismissal, and live list filtering.", "src/showcase/boardui/core-inputs.tsx", [
        mkDemo("bui-search-field", "showcase/boardui#search-field"),
      ]),
      mkItem("tag-group", "Tag Group", "Interactive tag collection supporting single selection, multi-selection, keyboard pruning, semantic color tones, and compact sizes.", "src/showcase/boardui/core-inputs.tsx", [
        mkDemo("bui-tag-group", "showcase/boardui#tag-group"),
      ]),
      mkItem("time-field", "Time Field", "Segment-by-segment time editor with arrow-key stepping, 12-hour and 24-hour clock cycles, and optional seconds precision.", "src/showcase/boardui/core-inputs.tsx", [
        mkDemo("bui-time-field", "showcase/boardui#time-field"),
      ]),
      mkItem("token-input", "Token Input", "Rich prompt input with atomic file, person, and command tokens triggered live by @ and / suggestion popovers.", "src/showcase/boardui/core-inputs.tsx", [
        mkDemo("bui-token-input", "showcase/boardui#token-input"),
      ]),
      mkItem("input-patterns", "Input Patterns", "Date picker input, password visibility toggle, numeric stepper controls, and formatted international phone input.", "src/showcase/examples/inputs-dropdowns.tsx", [
        mkDemo("ex-date-input", "showcase/examples#date-input"),
        mkDemo("ex-password-toggle", "showcase/examples#password-input-toggle"),
        mkDemo("ex-number-controls", "showcase/examples#number-input-controls"),
        mkDemo("ex-phone-input", "showcase/examples#phone-input"),
      ]),
    ],
    navigation: [
      mkItem("tabs-patterns", "Tabs Patterns", "Controlled tab panels, equal-width tab bars, and nested multi-level tab hierarchies.", "src/showcase/examples/forms-tabs-accordions.tsx", [
        mkDemo("ex-tabs-suite", "showcase/examples#tabs-suite"),
      ]),
    ],
    overlays: [
      mkItem("settings-modal", "Settings Modal", "Multi-section workspace settings dialog with left navigation rail, live preference switches, billing view, and floating save confirmation.", "src/showcase/boardui/application-suite.tsx", [
        mkDemo("bui-settings-modal", "showcase/boardui#settings-modal"),
      ]),
      mkItem("dropdown-menu-examples", "Dropdown Menu Patterns", "Account settings menu and rich block-type selector dropdowns wired to theme surface tokens.", "src/showcase/examples/inputs-dropdowns.tsx", [
        mkDemo("ex-account-dropdown", "showcase/examples#account-settings-dropdown"),
        mkDemo("ex-block-type-selector", "showcase/examples#block-type-selector"),
      ]),
      mkItem("alert-dialog-confirmation", "Centered Confirmation Dialog", "Destructive confirmation modal featuring a centered icon badge and dual action controls.", "src/showcase/examples/forms-tabs-accordions.tsx", [
        mkDemo("ex-alert-dialog-centered", "showcase/examples#alert-dialog-centered"),
      ]),
    ],
    layout: [
      mkItem("accordion-patterns", "Accordion Toggle Patterns", "Expandable accordion forms and icon-prefixed disclosures using clean plus and minus indicators.", "src/showcase/examples/forms-tabs-accordions.tsx", [
        mkDemo("ex-plus-minus-accordions", "showcase/examples#plus-minus-accordions"),
      ]),
    ],
    display: [
      mkItem("stat-cards", "Stat Cards", "KPI metric cards in plain, footer-band, and pointer-scrubbing line or bar sparkline variations.", "src/showcase/boardui/application-suite.tsx", [
        mkDemo("bui-stat-cards", "showcase/boardui#stat-cards"),
      ]),
    ],
    feedback: [
      mkItem("announcement", "Announcement", "Compact onboarding and release banner card with leading icon, optional call to action, and smooth blur-scale dismissal.", "src/showcase/boardui/core-feedback-actions.tsx", [
        mkDemo("bui-announcement", "showcase/boardui#announcement"),
      ]),
      mkItem("meter", "Meter", "Quantity and capacity indicator rendered as a continuous bar or interactive wave of upright dashes with semantic tones.", "src/showcase/boardui/core-feedback-actions.tsx", [
        mkDemo("bui-meter", "showcase/boardui#meter"),
      ]),
      mkItem("notification-center", "Notification Center", "Activity inbox with filter tabs, unread counters, avatar and status visuals, inline actions, and mark-all-read behavior.", "src/showcase/boardui/core-feedback-actions.tsx", [
        mkDemo("bui-notification-center", "showcase/boardui#notification-center"),
      ]),
      mkItem("alert-examples", "Alert Patterns", "Complete collection of standard, informational, success, warning, and error alert banners.", "src/showcase/examples/alerts-suite.tsx", [
        mkDemo("ex-alerts-featured", "showcase/examples#alerts-featured"),
        mkDemo("ex-alerts-all", "showcase/examples#alerts-all"),
      ]),
    ],
    developer: [
      mkItem("media-primitives", "Media & Uploader", "Responsive media cards, grid galleries, keyboard lightbox viewer, and transport-agnostic file dropzone.", "src/primitives/media/media-primitives.tsx", [mkDemo("primitive-media", "primitives/media#demo")]),
      mkItem("code-editor", "Code Editor", "Theme-synchronized CodeMirror 6 editor with syntax highlighting, word wrap, and keyboard save bindings.", "src/primitives/ide/code-editor.tsx", [mkDemo("primitive-code-editor", "primitives/code-editor#demo")]),
      mkItem("file-tree", "File Tree", "Workspace file explorer with live search filtering, collapsible folders, and unsaved indicators.", "src/primitives/ide/file-tree.tsx", [mkDemo("primitive-file-tree", "primitives/file-tree#demo")]),
      mkItem("terminal-surface", "Terminal Surface", "Interactive xterm.js terminal surface synchronized automatically with light and dark theme tokens.", "src/primitives/ide/terminal-surface.tsx", [mkDemo("primitive-terminal-surface", "primitives/terminal-surface#demo")]),
      mkItem("node-workflow-canvas", "Node Workflow Canvas", "Interactive automation flow canvas built on React Flow with custom theme-styled nodes and edge connectors.", "src/primitives/canvas/node-workflow-canvas.tsx", [mkDemo("primitive-node-workflow", "primitives/node-workflow#demo")]),
      mkItem("network-graph", "Network Graph", "Interactive D3 relationship graph with deterministic hub layouts, force physics, and pan-zoom controls.", "src/primitives/canvas/network-graph.tsx", [mkDemo("primitive-network-graph", "primitives/network-graph#demo")]),
      mkItem("rich-text-editor", "Rich Text Editor", "Structured markdown document editor with formatting toolbar shortcuts and live split preview.", "src/primitives/editor/rich-text-editor.tsx", [mkDemo("primitive-rich-text-editor", "primitives/rich-text-editor#demo")]),
    ],
  }

  const subgroups: CatalogSubgroup[] = [
    {
      id: "comp-actions",
      title: "Actions & Triggers",
      items: [
        ...pick("button", "button-group", "toggle", "toggle-group"),
        ...extraByCategory.actions,
      ].sort((a, b) => a.title.localeCompare(b.title)),
    },
    {
      id: "comp-inputs",
      title: "Inputs & Selection",
      items: [
        ...pick("checkbox", "combobox", "date-picker", "input", "input-group", "input-otp", "label", "native-select", "radio-group", "select", "slider", "switch", "textarea"),
        ...extraByCategory.inputs,
      ].sort((a, b) => a.title.localeCompare(b.title)),
    },
    {
      id: "comp-forms",
      title: "Form & Field",
      items: pick("field", "form", "questionnaire"),
    },
    {
      id: "comp-navigation",
      title: "Navigation",
      items: [
        ...pick("breadcrumb", "command", "menubar", "navigation-menu", "pagination", "sidebar", "tabs"),
        ...extraByCategory.navigation,
      ].sort((a, b) => a.title.localeCompare(b.title)),
    },
    {
      id: "comp-overlays",
      title: "Overlays & Menus",
      items: [
        ...pick("alert-dialog", "context-menu", "dialog", "drawer", "dropdown-menu", "hover-card", "popover", "sheet", "tooltip"),
        ...extraByCategory.overlays,
      ].sort((a, b) => a.title.localeCompare(b.title)),
    },
    {
      id: "comp-layout",
      title: "Layout & Structure",
      items: [
        ...pick("accordion", "aspect-ratio", "card", "collapsible", "direction", "resizable", "scroll-area", "separator"),
        ...extraByCategory.layout,
      ].sort((a, b) => a.title.localeCompare(b.title)),
    },
    {
      id: "comp-display",
      title: "Data Display",
      items: [
        ...pick("avatar", "badge", "calendar", "carousel", "chart", "data-table", "empty", "item", "kbd", "marker", "table", "typography"),
        ...extraByCategory.display,
      ].sort((a, b) => a.title.localeCompare(b.title)),
    },
    {
      id: "comp-feedback",
      title: "Feedback & Status",
      items: [
        ...pick("alert", "progress", "skeleton", "spinner", "toast"),
        ...extraByCategory.feedback,
      ].sort((a, b) => a.title.localeCompare(b.title)),
    },
    {
      id: "comp-developer",
      title: "Developer & Media",
      items: [
        ...pick("code-block"),
        ...extraByCategory.developer,
      ].sort((a, b) => a.title.localeCompare(b.title)),
    },
  ]

  // Catch any newly added upstream component while excluding consolidated duplicates (sonner -> toast)
  const placed = new Set([...collectItems(subgroups).map((i) => i.name), ...AI_UPSTREAM_NAMES, "sonner"])
  const unplaced = enrichedUpstream.filter((i) => !placed.has(i.name))
  if (unplaced.length) {
    subgroups.push({ id: "comp-additional", title: "Additional", items: unplaced })
  }

  return {
    componentsGroup: {
      id: "components",
      title: "Components",
      description: "Accessible UI primitives and interactive interface patterns built on Base UI and semantic design tokens.",
      subgroups,
      items: collectItems(subgroups),
    },
    aiUpstreamItems,
  }
}

// ---------------------------------------------------------------------------
// Data Tables Group
// ---------------------------------------------------------------------------

const tablesGroup: StudioGroup = {
  id: "tables",
  title: "Data Tables",
  description: "Production data tables, keyboard-navigable data grids, and inventory CRUD workspaces powered by TanStack Table.",
  items: [
    mkItem("tablecn-data-table", "Faceted Data Table", "Faceted filters with live counts, numeric range sliders, date filtering, multi-column sorting, view presets, bulk actions, and CSV export.", "src/showcase/tables/tablecn-data-table.tsx", [
      mkDemo("tablecn-data-table", "showcase/tables#tablecn-data-table"),
    ]),
    mkItem("tablecn-data-grid", "Spreadsheet Data Grid", "Spreadsheet-style keyboard-navigable data grid with inline cell editing, configurable row density, instant search, and clipboard copy.", "src/showcase/tables/tablecn-data-grid.tsx", [
      mkDemo("tablecn-data-grid", "showcase/tables#tablecn-data-grid"),
    ]),
    mkItem("pro-data-table", "Pro Data Table", "Column drag reordering, interactive width resizing, sticky column pinning, contextual header menus, and CSV export.", "src/primitives/data-table/pro-data-table.tsx", [
      mkDemo("primitive-pro-data-table", "primitives/pro-data-table#demo"),
    ]),
    mkItem("pro-data-table-crud", "Inventory CRUD Workspace", "End-to-end inventory management table with item creation modal, faceted filtering, bulk deletion, and live search.", "src/showcase/blocks/pro-data-table-crud.tsx", [
      mkDemo("block-pro-data-table-crud", "showcase/blocks#pro-data-table-crud"),
    ]),
  ],
}

// ---------------------------------------------------------------------------
// Charts Group — Grouped by Library & Chart Type with Exact Individual Counts
// ---------------------------------------------------------------------------

function buildChartsGroup(upstreamCharts: CatalogGroup): StudioGroup {
  const shadcnUpstream = upstreamCharts.items.filter((i) => i.name !== "all")
  const byPrefix = (prefix: string) => shadcnUpstream.filter((i) => i.name.startsWith(prefix))

  const shadcnAdv = {
    stream: mkItem("shadcn-stream", "Streamgraph", "Organic silhouette flow chart tracking multi-series proportions over time.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-stream", "showcase/charts/shadcn-adv#stream")]),
    diverging: mkItem("shadcn-diverging", "Diverging Bar", "Centered bidirectional bar chart comparing positive and negative balance metrics.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-diverging", "showcase/charts/shadcn-adv#diverging")]),
    marimekko: mkItem("shadcn-marimekko", "Marimekko Mosaic", "Variable-width stacked mosaic encoding market share alongside category composition.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-marimekko", "showcase/charts/shadcn-adv#marimekko")]),
    waffle: mkItem("shadcn-waffle", "Waffle Grid", "Hundred-cell proportional unit grid for clear percentage breakdowns.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-waffle", "showcase/charts/shadcn-adv#waffle")]),
    funnel: mkItem("shadcn-funnel", "Conversion Funnel", "Stage-by-stage retention funnel illustrating drop-off and conversion rates.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-funnel", "showcase/charts/shadcn-adv#funnel")]),
    gantt: mkItem("shadcn-gantt", "Gantt Timeline", "Project schedule timeline with milestone bars and live completion indicators.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-gantt", "showcase/charts/shadcn-adv#gantt")]),
    liveLine: mkItem("shadcn-live-line", "Live Streaming Line", "Real-time telemetry line chart with interactive pause and resume controls.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-live-line", "showcase/charts/shadcn-adv#live-line")]),
    composed: mkItem("shadcn-composed", "Composed Bar & Trend", "Layered categorical bars, filled area baseline, and trend line in one view.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-composed", "showcase/charts/shadcn-adv#composed")]),
    candlestick: mkItem("shadcn-candlestick", "Candlestick Financial", "Interactive open-high-low-close financial candlesticks with hover readouts.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-candlestick", "showcase/charts/shadcn-adv#candlestick")]),
    scatter: mkItem("shadcn-scatter", "Scatter Plot", "Multi-series proportional bubble scatter plot with coordinate tooltips.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-scatter", "showcase/charts/shadcn-adv#scatter")]),
    density: mkItem("shadcn-density", "Density Estimate", "Smooth kernel density estimation curves comparing bimodal distributions.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-density", "showcase/charts/shadcn-adv#density")]),
    hexbin: mkItem("shadcn-hexbin", "Hexbin Density", "Interactive hexagonal spatial aggregation grid for high-density coordinates.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-hexbin", "showcase/charts/shadcn-adv#hexbin")]),
    ridgeline: mkItem("shadcn-ridgeline", "Ridgeline Distribution", "Overlapping density profiles highlighting seasonal shifts across periods.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-ridgeline", "showcase/charts/shadcn-adv#ridgeline")]),
    vectorField: mkItem("shadcn-vector-field", "Vector Field", "Directional flow arrow grid visualizing magnitude and angle across two axes.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-vector-field", "showcase/charts/shadcn-adv#vector-field")]),
    treemap: mkItem("shadcn-treemap", "Treemap", "Proportional nested rectangle treemap displaying relative module footprint.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-treemap", "showcase/charts/shadcn-adv#treemap")]),
    radial: mkItem("shadcn-radial", "Radial SLA Rings", "Concentric multi-ring progress chart for service-level targets.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-radial", "showcase/charts/shadcn-adv#radial")]),
    choropleth: mkItem("shadcn-choropleth", "Choropleth Map", "Interactive regional intensity map shaded smoothly by metric density.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-choropleth", "showcase/charts/shadcn-adv#choropleth")]),
    globe: mkItem("shadcn-globe", "Interactive Globe", "Orthographic rotating globe showcasing global edge nodes and regions.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-globe", "showcase/charts/shadcn-adv#globe")]),
    routeMap: mkItem("shadcn-route-map", "Route Map", "Geodesic arc map illustrating flight corridors and regional latency routes.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-route-map", "showcase/charts/shadcn-adv#route-map")]),
    bubbleMap: mkItem("shadcn-bubble-map", "Bubble Map", "Geographic proportional symbol map plotting deployment volume by city.", "src/showcase/charts/shadcn-advanced-charts.tsx", [mkDemo("shadcn-bubble-map", "showcase/charts/shadcn-adv#bubble-map")]),
  }

  // Library 1: shadcn Charts (90 charts)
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

  // Library 2: EvilCharts (36 individual charts across Recharts & ECharts engines)
  const evilSubgroup: CatalogSubgroup = {
    id: "vendor-evilcharts",
    title: "EvilCharts",
    subgroups: [
      {
        id: "evil-area",
        title: "Area",
        items: [
          mkItem("evil-recharts-area", "Gradient Area · Recharts", "Stacked gradient area chart with interactive brush powered by Recharts.", "src/showcase/charts/evilcharts-recharts.tsx", [mkDemo("evil-recharts-area", "showcase/charts/evilcharts-recharts#area")]),
          mkItem("evil-echarts-area", "Gradient Area · ECharts", "Smooth multi-series gradient area rendered with ECharts canvas engine.", "src/showcase/charts/evilcharts-echarts.tsx", [mkDemo("evil-echarts-area", "showcase/charts/evilcharts-echarts#area")]),
          mkItem("evil-area-hatched", "Hatched Area", "Diagonal hatched pattern fill area chart for distinctive visual separation.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-area-hatched", "showcase/charts/evilcharts-variants#area-hatched")]),
          mkItem("evil-area-dashed-bump", "Dashed Bump Area", "Animated dashed stroke area with highlighted point markers.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-area-dashed-bump", "showcase/charts/evilcharts-variants#area-dashed-bump")]),
        ],
      },
      {
        id: "evil-bar",
        title: "Bar",
        items: [
          mkItem("evil-recharts-bar", "Rounded Bar · Recharts", "Clean rounded bar chart with dynamic hover highlight on Recharts.", "src/showcase/charts/evilcharts-recharts.tsx", [mkDemo("evil-recharts-bar", "showcase/charts/evilcharts-recharts#bar")]),
          mkItem("evil-echarts-bar", "Rounded Bar · ECharts", "High-contrast categorical bar comparison rendered on ECharts.", "src/showcase/charts/evilcharts-echarts.tsx", [mkDemo("evil-echarts-bar", "showcase/charts/evilcharts-echarts#bar")]),
          mkItem("evil-bar-hatched", "Hatched Bar", "Textured SVG hatch pattern bars bound directly to theme chart variables.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-bar-hatched", "showcase/charts/evilcharts-variants#bar-hatched")]),
          mkItem("evil-bar-glowing-stacked", "Glowing Stacked Bar", "Layered stacked bars with subtle glow accents and interactive totals.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-bar-glowing-stacked", "showcase/charts/evilcharts-variants#bar-glowing-stacked")]),
          mkItem("evil-bar-horizontal-striped", "Horizontal Striped Bar", "Horizontal ranking bars paired with striped tracks for rapid comparison.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-bar-horizontal-striped", "showcase/charts/evilcharts-variants#bar-horizontal-striped")]),
        ],
      },
      {
        id: "evil-line",
        title: "Line",
        items: [
          mkItem("evil-recharts-line", "Glowing Line · Recharts", "Multi-series trend lines with subtle glow filters powered by Recharts.", "src/showcase/charts/evilcharts-recharts.tsx", [mkDemo("evil-recharts-line", "showcase/charts/evilcharts-recharts#line")]),
          mkItem("evil-echarts-line", "Glowing Line · ECharts", "Smooth multi-series trend lines with rich crosshair tooltips on ECharts.", "src/showcase/charts/evilcharts-echarts.tsx", [mkDemo("evil-echarts-line", "showcase/charts/evilcharts-echarts#line")]),
          mkItem("evil-line-animated-dashed", "Animated Dashed Line", "Flowing animated dash-offset line emphasizing projected or live series.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-line-animated-dashed", "showcase/charts/evilcharts-variants#line-animated-dashed")]),
          mkItem("evil-line-step-echarts", "Step Line · ECharts", "Discrete step-transition line chart rendered with ECharts.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-line-step-echarts", "showcase/charts/evilcharts-variants#line-step-echarts")]),
        ],
      },
      {
        id: "evil-composed",
        title: "Composed",
        items: [
          mkItem("evil-recharts-composed", "Revenue & Profit · Recharts", "Combined bar volume and profit trend line built with Recharts.", "src/showcase/charts/evilcharts-recharts.tsx", [mkDemo("evil-recharts-composed", "showcase/charts/evilcharts-recharts#composed")]),
          mkItem("evil-echarts-composed", "Revenue & Profit · ECharts", "Dual-series composed bar and line visualization rendered on ECharts.", "src/showcase/charts/evilcharts-echarts.tsx", [mkDemo("evil-echarts-composed", "showcase/charts/evilcharts-echarts#composed")]),
          mkItem("evil-composed-hatched", "Hatched Composed", "Hatched revenue bars layered beneath a smooth margin trend line.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-composed-hatched", "showcase/charts/evilcharts-variants#composed-hatched")]),
          mkItem("evil-composed-duotone-echarts", "Duotone Composed · ECharts", "Two-tone composed columns and spline overlay built on ECharts.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-composed-duotone-echarts", "showcase/charts/evilcharts-variants#composed-duotone-echarts")]),
        ],
      },
      {
        id: "evil-pie",
        title: "Pie & Donut",
        items: [
          mkItem("evil-recharts-pie", "Solid Pie · Recharts", "Proportional pie slices with crisp theme borders on Recharts.", "src/showcase/charts/evilcharts-recharts.tsx", [mkDemo("evil-recharts-pie", "showcase/charts/evilcharts-recharts#pie")]),
          mkItem("evil-echarts-pie", "Solid Pie · ECharts", "Interactive proportional pie chart with animated hover emphasis on ECharts.", "src/showcase/charts/evilcharts-echarts.tsx", [mkDemo("evil-echarts-pie", "showcase/charts/evilcharts-echarts#pie")]),
          mkItem("evil-pie-donut-padded", "Padded Donut", "Spaced rounded-corner donut segments with centered summary readout.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-pie-donut-padded", "showcase/charts/evilcharts-variants#pie-donut-padded")]),
          mkItem("evil-pie-donut-echarts", "Rounded Donut · ECharts", "Rounded arc donut chart with interactive legend toggles on ECharts.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-pie-donut-echarts", "showcase/charts/evilcharts-variants#pie-donut-echarts")]),
        ],
      },
      {
        id: "evil-radar",
        title: "Radar",
        items: [
          mkItem("evil-recharts-radar", "Filled Radar · Recharts", "Translucent multi-axis polygon comparison powered by Recharts.", "src/showcase/charts/evilcharts-recharts.tsx", [mkDemo("evil-recharts-radar", "showcase/charts/evilcharts-recharts#radar")]),
          mkItem("evil-echarts-radar", "Filled Radar · ECharts", "Multi-dimensional spider radar visualization rendered on ECharts.", "src/showcase/charts/evilcharts-echarts.tsx", [mkDemo("evil-echarts-radar", "showcase/charts/evilcharts-echarts#radar")]),
          mkItem("evil-radar-lines", "Lines Only Radar", "Crisp stroked radar contours without interior fill for clean overlays.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-radar-lines", "showcase/charts/evilcharts-variants#radar-lines")]),
          mkItem("evil-radar-circle-echarts", "Circular Radar · ECharts", "Concentric circular radar web rendered smoothly on ECharts.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-radar-circle-echarts", "showcase/charts/evilcharts-variants#radar-circle-echarts")]),
        ],
      },
      {
        id: "evil-radial",
        title: "Radial",
        items: [
          mkItem("evil-recharts-radial", "Concentric Radial · Recharts", "Multi-ring radial progress bars styled with theme chart hues on Recharts.", "src/showcase/charts/evilcharts-recharts.tsx", [mkDemo("evil-recharts-radial", "showcase/charts/evilcharts-recharts#radial")]),
          mkItem("evil-echarts-radial", "Concentric Radial · ECharts", "Animated polar radial rings with smooth rounded caps on ECharts.", "src/showcase/charts/evilcharts-echarts.tsx", [mkDemo("evil-echarts-radial", "showcase/charts/evilcharts-echarts#radial")]),
          mkItem("evil-radial-semi", "Semi-Gauge Radial", "Half-circle radial KPI gauge displaying utilization against target.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-radial-semi", "showcase/charts/evilcharts-variants#radial-semi")]),
          mkItem("evil-radial-semi-echarts", "Semi-Gauge Radial · ECharts", "Semicircular progress gauge rendered with ECharts.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-radial-semi-echarts", "showcase/charts/evilcharts-variants#radial-semi-echarts")]),
        ],
      },
      {
        id: "evil-heatmap",
        title: "Heatmap",
        items: [
          mkItem("evil-recharts-heatmap", "Activity Heatmap · Recharts", "Calendar activity intensity matrix styled with theme color steps.", "src/showcase/charts/evilcharts-recharts.tsx", [mkDemo("evil-recharts-heatmap", "showcase/charts/evilcharts-recharts#heatmap")]),
          mkItem("evil-echarts-heatmap", "Activity Heatmap · ECharts", "High-density time-slot heatmap matrix rendered with ECharts.", "src/showcase/charts/evilcharts-echarts.tsx", [mkDemo("evil-echarts-heatmap", "showcase/charts/evilcharts-echarts#heatmap")]),
          mkItem("evil-heatmap-rounded", "Rounded Grid Heatmap", "Soft rounded matrix cells visualizing daily engagement intensity.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-heatmap-rounded", "showcase/charts/evilcharts-variants#heatmap-rounded")]),
        ],
      },
      {
        id: "evil-sankey",
        title: "Sankey",
        items: [
          mkItem("evil-recharts-sankey", "Flow Sankey · Recharts", "Multi-stage resource allocation diagram rendered with Recharts.", "src/showcase/charts/evilcharts-recharts.tsx", [mkDemo("evil-recharts-sankey", "showcase/charts/evilcharts-recharts#sankey")]),
          mkItem("evil-echarts-sankey", "Flow Sankey · ECharts", "Interactive node-and-link flow diagram rendered on ECharts.", "src/showcase/charts/evilcharts-echarts.tsx", [mkDemo("evil-echarts-sankey", "showcase/charts/evilcharts-echarts#sankey")]),
          mkItem("evil-sankey-gradient", "Gradient Link Sankey", "Smooth gradient ribbon transitions linking source and target nodes.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-sankey-gradient", "showcase/charts/evilcharts-variants#sankey-gradient")]),
          mkItem("evil-sankey-solid-echarts", "Solid Link Sankey · ECharts", "High-contrast solid flow ribbons rendered with ECharts.", "src/showcase/charts/evilcharts-variants.tsx", [mkDemo("evil-sankey-solid-echarts", "showcase/charts/evilcharts-variants#sankey-solid-echarts")]),
        ],
      },
    ],
  }

  // Library 3: TanStack Charts (25 individual charts)
  const tanstackSubgroup: CatalogSubgroup = {
    id: "vendor-tanstack",
    title: "TanStack Charts",
    subgroups: [
      {
        id: "ts-area-line",
        title: "Area & Line",
        items: [
          mkItem("tanstack-area", "Area Chart", "Smooth area mark with declarative scales and gradient fill.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-area", "showcase/charts/tanstack#area")]),
          mkItem("tanstack-multi-series", "Multi-Series Switcher", "Interactive switcher toggling between line, stacked area, and normalized share views.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-multi-series", "showcase/charts/tanstack#multi-series")]),
          mkItem("tanstack-difference", "Difference Area", "Dual-series comparison shading positive and negative variance bands.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-difference", "showcase/charts/tanstack#difference")]),
          mkItem("tanstack-step-line", "Step Line", "Discrete step-interpolated curve paired with an SLA threshold rule.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-step-line", "showcase/charts/tanstack#step-line")]),
        ],
      },
      {
        id: "ts-bar",
        title: "Bar & Waterfall",
        items: [
          mkItem("tanstack-grouped-bar", "Grouped Bar", "Side-by-side grouped columns comparing quarterly metrics across tiers.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-grouped-bar", "showcase/charts/tanstack#grouped-bar")]),
          mkItem("tanstack-horizontal-bar", "Horizontal Bar", "Ranked horizontal latency bars with crisp direct value readouts.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-horizontal-bar", "showcase/charts/tanstack#horizontal-bar")]),
          mkItem("tanstack-waterfall", "Waterfall Bridge", "Cumulative financial bridge breaking down net monthly recurring revenue changes.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-waterfall", "showcase/charts/tanstack#waterfall")]),
        ],
      },
      {
        id: "ts-scatter-vector",
        title: "Scatter & Vector",
        items: [
          mkItem("tanstack-scatter-regression", "Scatter Regression", "Multi-cluster scatter points overlaid with a linear regression confidence band.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-scatter-regression", "showcase/charts/tanstack#scatter-regression")]),
          mkItem("tanstack-vector-field", "Vector Field", "Directional arrow matrix representing two-dimensional flow velocity.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-vector-field", "showcase/charts/tanstack#vector-field")]),
        ],
      },
      {
        id: "ts-distribution",
        title: "Distribution",
        items: [
          mkItem("tanstack-histogram", "Histogram", "Binned frequency distribution histogram built with native TanStack marks.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-histogram", "showcase/charts/tanstack#histogram")]),
          mkItem("tanstack-boxplot", "Box Plot", "Quartile whisker box plots highlighting medians, interquartile spread, and outliers.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-boxplot", "showcase/charts/tanstack#boxplot")]),
          mkItem("tanstack-violin", "Violin Plot", "Mirrored kernel density shapes illustrating continuous distribution density.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-violin", "showcase/charts/tanstack#violin")]),
          mkItem("tanstack-ridgeline", "Ridgeline Plot", "Stacked density ridgelines comparing cohort response profiles.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-ridgeline", "showcase/charts/tanstack#ridgeline")]),
          mkItem("tanstack-waffle", "Waffle Chart", "Grid-based proportional unit squares communicating share at a glance.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-waffle", "showcase/charts/tanstack#waffle")]),
        ],
      },
      {
        id: "ts-spatial",
        title: "Spatial & Density",
        items: [
          mkItem("tanstack-hexbin", "Hexbin Grid", "Screen-space hexagonal binning aggregating dense point clouds.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-hexbin", "showcase/charts/tanstack#hexbin")]),
          mkItem("tanstack-density", "Density Contour", "Topographic kernel density contour bands over two-dimensional coordinates.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-density", "showcase/charts/tanstack#density")]),
          mkItem("tanstack-voronoi", "Voronoi Diagram", "Nearest-neighbor Voronoi cell tessellation for spatial proximity inspection.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-voronoi", "showcase/charts/tanstack#voronoi")]),
        ],
      },
      {
        id: "ts-hierarchy",
        title: "Hierarchy & Flow",
        items: [
          mkItem("tanstack-treemap", "Treemap", "Hierarchical squarified tiling displaying nested size proportions.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-treemap", "showcase/charts/tanstack#treemap")]),
          mkItem("tanstack-sunburst", "Sunburst", "Radial hierarchical ring partitioning from root category to leaf segments.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-sunburst", "showcase/charts/tanstack#sunburst")]),
          mkItem("tanstack-sankey", "Sankey Flow", "Directed multi-stage energy and budget flow diagram.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-sankey", "showcase/charts/tanstack#sankey")]),
        ],
      },
      {
        id: "ts-polar",
        title: "Polar & Radar",
        items: [
          mkItem("tanstack-polar-pie", "Polar Pie & Donut", "Polar coordinate pie and donut partition with interactive slice labels.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-polar-pie", "showcase/charts/tanstack#polar-pie")]),
          mkItem("tanstack-radial-bar", "Radial Bar", "Nightingale rose radial bars scaling outward from a shared center.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-radial-bar", "showcase/charts/tanstack#radial-bar")]),
          mkItem("tanstack-polar-radar", "Polar Radar", "Multi-metric polar polygon chart comparing capability dimensions.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-polar-radar", "showcase/charts/tanstack#polar-radar")]),
        ],
      },
      {
        id: "ts-financial",
        title: "Financial & Timeline",
        items: [
          mkItem("tanstack-candlestick", "Candlestick Financial", "Trading session open-high-low-close candlesticks with gain and loss coloring.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-candlestick", "showcase/charts/tanstack#candlestick")]),
          mkItem("tanstack-gantt", "Gantt Timeline", "Interval schedule bars tracking sprint milestones across teams.", "src/showcase/charts/tanstack-charts.tsx", [mkDemo("tanstack-gantt", "showcase/charts/tanstack#gantt")]),
        ],
      },
    ],
  }

  const subgroups = [shadcnSubgroup, evilSubgroup, tanstackSubgroup]
  const allIndividualCharts = collectItems(subgroups)
  const allChartsPage: CatalogItem = {
    name: "all",
    title: "All Charts",
    description: "Every chart across shadcn Charts, EvilCharts, and TanStack Charts rendered together in a responsive gallery.",
    source: "src/showcase/charts",
    docs: false,
    layout: "grid",
    demos: allIndividualCharts.flatMap((c) => c.demos),
  }

  return {
    id: "charts",
    title: "Charts",
    description: "Multi-engine data visualizations organized by library and chart type across shadcn Charts, EvilCharts, and TanStack Charts.",
    subgroups,
    items: [allChartsPage, ...allIndividualCharts],
  }
}

// ---------------------------------------------------------------------------
// AI Group (All AI Primitives, Conversation, Agents, Sandbox & Voice)
// ---------------------------------------------------------------------------

function buildAiGroup(aiUpstreamItems: CatalogItem[]): StudioGroup {
  const aiSubgroups: CatalogSubgroup[] = [
    {
      id: "ai-primitives",
      title: "Workspaces & Primitives",
      items: [
        mkItem("ai-chat-workspace", "AI Chat Workspace", "Multi-thread AI chat workspace with collapsible reasoning steps, artifact cards, and prompt composer.", "src/showcase/blocks/ai-chat-workspace.tsx", [mkDemo("block-ai-chat-workspace", "showcase/blocks#ai-chat-workspace")]),
        mkItem("composer-loader", "Composer Loader", "Iridescent orbiting rim light and inward bloom wrapping an active chat composer while an agent responds.", "src/showcase/boardui/ai-suite.tsx", [mkDemo("bui-composer-loader", "showcase/boardui#composer-loader")]),
        mkItem("ai-chat-primitives", "AI Chat Primitives", "Composable conversation stream, collapsible reasoning trace, artifact preview, and prompt composer.", "src/primitives/ai/ai-chat-primitives.tsx", [mkDemo("primitive-ai-chat", "primitives/ai-chat#demo")]),
        ...aiUpstreamItems,
      ],
    },
    {
      id: "ai-conversation",
      title: "Conversation & Messaging",
      items: [
        mkItem("composer-attachments", "Composer Attachments", "Prompt composer carrying 56px image and document tiles with sequential clockwise upload progress rings.", "src/showcase/boardui/ai-suite.tsx", [mkDemo("bui-composer-attachments", "showcase/boardui#composer-attachments")]),
        mkItem("ai-chat-bubble-scroller", "Chat Bubbles & Scroller", "Interactive message bubbles with automatic scroll tracking and jump-to-latest indicator.", "src/showcase/ai/ai-conversation.tsx", [mkDemo("ai-chat-bubble", "showcase/ai#chat-bubble-scroller")]),
        mkItem("ai-branch-prompt", "Branches & Prompt Composer", "Conversation branch switcher, prompt suggestion chips, and multi-file attachment composer.", "src/showcase/ai/ai-conversation.tsx", [mkDemo("ai-branch-prompt", "showcase/ai#branch-prompt-attachments")]),
        mkItem("ai-citations-sources", "Inline Citations & Sources", "Interactive superscript citation popovers, expandable reference lists, and external chat handoffs.", "src/showcase/ai/ai-conversation.tsx", [mkDemo("ai-citations", "showcase/ai#citations-sources")]),
      ],
    },
    {
      id: "ai-agents",
      title: "Agents & Reasoning",
      items: [
        mkItem("agent-thinking", "Agent Thinking", "Animated agent thinking states featuring wave, spin, twinkling stars, and infinity comet indicators with shimmering labels and elapsed timers.", "src/showcase/boardui/ai-suite.tsx", [mkDemo("bui-agent-thinking", "showcase/boardui#agent-thinking")]),
        mkItem("web-search", "Web Search", "Streaming research trail logging agent search queries and branching into overlapping site source stacks.", "src/showcase/boardui/ai-suite.tsx", [mkDemo("bui-web-search", "showcase/boardui#web-search")]),
        mkItem("ai-agent-persona-context", "Agent Persona & Context", "Agent persona selector, active subagent roster, context window meter, and checkpoint marker.", "src/showcase/ai/ai-agents-reasoning.tsx", [mkDemo("ai-agent-persona", "showcase/ai#agent-persona-context")]),
        mkItem("ai-reasoning-plan-queue", "Reasoning, Plan & Queue", "Collapsible chain-of-thought trace paired with a live task plan and follow-up queue.", "src/showcase/ai/ai-agents-reasoning.tsx", [mkDemo("ai-reasoning-plan", "showcase/ai#reasoning-plan-queue")]),
        mkItem("ai-tool-trace-confirmation", "Tool Trace & Approval", "Tool execution span waterfall trace and human-in-the-loop approval confirmation prompt.", "src/showcase/ai/ai-agents-reasoning.tsx", [mkDemo("ai-tool-trace", "showcase/ai#tool-trace-confirmation")]),
      ],
    },
    {
      id: "ai-developer",
      title: "Developer & Sandbox",
      items: [
        mkItem("ai-artifact-sandbox", "Artifact & Code Sandbox", "Live artifact switcher with preview and source tabs, sandbox execution controls, and one-click copy.", "src/showcase/ai/ai-developer-sandbox.tsx", [mkDemo("ai-artifact-sandbox", "showcase/ai#artifact-sandbox")]),
        mkItem("ai-dev-metadata", "Repository & Schema Metadata", "Commit diff card, masked environment variables, package summary, file tree, and schema contract.", "src/showcase/ai/ai-developer-sandbox.tsx", [mkDemo("ai-dev-metadata", "showcase/ai#dev-metadata")]),
        mkItem("ai-diagnostics-tests", "Diagnostics & Test Runner", "Formatted command output, interactive stack trace frames, and pass-fail test suite report.", "src/showcase/ai/ai-developer-sandbox.tsx", [mkDemo("ai-diagnostics-tests", "showcase/ai#diagnostics-tests")]),
      ],
    },
    {
      id: "ai-voice-media",
      title: "Voice & Media",
      items: [
        mkItem("ai-voice-selectors", "Voice & Model Selectors", "Clean model, voice, and microphone selectors paired with animated speech capture and transcription.", "src/showcase/ai/ai-voice-media.tsx", [mkDemo("ai-voice-selectors", "showcase/ai#voice-selectors")]),
        mkItem("ai-audio-image", "Audio & Generated Media", "Interactive audio briefing player and seed-regenerating AI image preview canvas.", "src/showcase/ai/ai-voice-media.tsx", [mkDemo("ai-audio-image", "showcase/ai#audio-generated-image")]),
      ],
    },
  ]

  return {
    id: "ai",
    title: "AI",
    description: "Dedicated AI interface suite uniting chat primitives, agent reasoning traces, code sandboxes, and voice controls.",
    subgroups: aiSubgroups,
    items: collectItems(aiSubgroups),
  }
}

// ---------------------------------------------------------------------------
// Motion & Effects Group
// ---------------------------------------------------------------------------

const motionSubgroups: CatalogSubgroup[] = [
  {
    id: "motion-text",
    title: "Text & Numbers",
    items: [
      mkItem("motion-text-effects", "Text Reveal, Loop & Scramble", "Per-word blur reveal, vertical text loop, cipher scramble, and shimmer morph typography.", "src/showcase/motion/motion-primitives.tsx", [mkDemo("mp-text-effects", "showcase/motion#text-effects")]),
      mkItem("motion-numbers-spinning", "Sliding Numbers & Orbital Text", "Spring-animated numeric ticker and rotating circular typography stamp.", "src/showcase/motion/motion-primitives.tsx", [mkDemo("mp-numbers-spinning", "showcase/motion#numbers-spinning")]),
    ],
  },
  {
    id: "motion-surfaces",
    title: "Interactive Surfaces",
    items: [
      mkItem("motion-interactive-surfaces", "Spotlight, Tilt & Magnetic Dock", "Shared-layout tabs, pointer spotlight card, 3D tilt, magnetic button, and magnifying dock.", "src/showcase/motion/motion-primitives.tsx", [mkDemo("mp-interactive-surfaces", "showcase/motion#interactive-surfaces")]),
      mkItem("motion-layout-primitives", "Transitions, Toolbar & Morph Dialog", "Directional transition panels, expandable search toolbar, split image comparison, and morphing dialog.", "src/showcase/motion/motion-primitives.tsx", [mkDemo("mp-layout-primitives", "showcase/motion#layout-primitives")]),
    ],
  },
  {
    id: "motion-effects",
    title: "3D & Visual Effects",
    items: [
      mkItem("card-3d", "3D Perspective Card", "Pointer-reactive 3D card with elevated depth layers and specular highlights.", "src/showcase/examples/ui-effects.tsx", [mkDemo("fx-card-3d", "showcase/effects#card-3d")]),
      mkItem("marquee-3d", "3D Marquee Wall", "Angled multi-column scrolling showcase marquee with smooth continuous motion.", "src/showcase/examples/ui-effects.tsx", [mkDemo("fx-marquee-3d", "showcase/effects#marquee-3d")]),
      mkItem("pin-3d", "3D Hover Pin", "Perspective-tilting pin card with glowing beacon stem on pointer focus.", "src/showcase/examples/ui-effects.tsx", [mkDemo("fx-pin-3d", "showcase/effects#pin-3d")]),
      mkItem("animated-beam", "Animated Beam", "Glowing SVG signal beams connecting source, hub, and destination nodes.", "src/showcase/examples/ui-effects.tsx", [mkDemo("fx-animated-beam", "showcase/effects#animated-beam")]),
      mkItem("animated-testimonials", "Animated Testimonials", "Stacked card-deck testimonials with directional spring transitions.", "src/showcase/examples/ui-effects.tsx", [mkDemo("fx-animated-testimonials", "showcase/effects#animated-testimonials")]),
      mkItem("animated-cursor-tooltip-hello", "Cursor & Micro Interactions", "Custom interactive cursor, spring avatar tooltip, stroke calligraphy reveal, and motion highlight.", "src/showcase/examples/ui-effects.tsx", [mkDemo("fx-micro-effects", "showcase/effects#micro-effects")]),
    ],
  },
]

const motionGroup: StudioGroup = {
  id: "motion",
  title: "Motion",
  description: "Physics-based motion primitives, typography animations, interactive surfaces, and 3D visual effects.",
  subgroups: motionSubgroups,
  items: collectItems(motionSubgroups),
}

// ---------------------------------------------------------------------------
// Templates Group
// ---------------------------------------------------------------------------

const templatesSubgroups: CatalogSubgroup[] = [
  {
    id: "templates-overview",
    title: "Overview & Components",
    items: [
      mkItem(
        "templates-catalog",
        "All Templates",
        "Filterable catalog of built-in ui-studio site templates by archetype, vertical, and style, with direct demo links and CLI install commands.",
        "src/showcase/templates/catalog-hub.tsx",
        [mkDemo("template-catalog-hub", "showcase/templates#catalog-hub")],
      ),
      mkItem(
        "harvested-components",
        "Harvested Components",
        "Interactive components harvested from Framer archive templates and packaged in @navin_hill/ui-studio-templates/components with semantic OKLCH tokens and reduced-motion support.",
        "src/showcase/templates/harvested-components.tsx",
        [mkDemo("template-harvested-components", "showcase/templates#harvested-components")],
      ),
    ],
  },
  {
    id: "templates-site",
    title: "Site Templates",
    items: [
      mkItem(
        "padel-club",
        "Padel Club",
        "Sports-club site template converted from a Framer archive project, covering all 26 source routes in 12 pages: home, courts and pricing, coaching and juniors, coaches list with CMS coach profiles, memberships with plan comparison, CMS events list and event detail, about and timeline, visit form, legal pages and 404. Copy and media live in replaceable content slots; motion comes from @navin_hill/ui-studio-motion.",
        "packages/templates/src/templates/padel-club/index.tsx",
        [mkDemo("template-padel-club", "showcase/templates#padel-club")],
      ),
      mkItem(
        "hive",
        "Hive",
        "Editorial product site template converted from a Framer archive project, covering all 6 source routes: home, about, pricing, contact, legal (tabbed documents) and a pixel 404. Brief-splitting hero, scroll-driven dashboard story, interactive brief-to-jobs diagram, pricing comparison, contact form and live numbers - all copy, media and navigation in replaceable content slots, with motion from @navin_hill/ui-studio-motion.",
        "packages/templates/src/templates/hive/index.tsx",
        [mkDemo("template-hive", "showcase/templates#hive")],
      ),
      mkItem(
        "relay",
        "Relay",
        "One-page SaaS landing template converted from a Framer archive project, covering its 2 source routes (home and 404): split hero with an interactive Board / List / Timeline workspace preview, pastel value cards, feature spotlights, workflow tiles, pricing tiers and an accessible FAQ accordion. Copy, media and navigation live in replaceable content slots; motion comes from @navin_hill/ui-studio-motion.",
        "packages/templates/src/templates/relay/index.tsx",
        [mkDemo("template-relay", "showcase/templates#relay")],
      ),
      mkItem(
        "morph",
        "Morph",
        "Designer portfolio template converted from a Framer archive project, covering all 10 source routes in 7 pages: home with live clock hero and sticky project cycler, work collection, CMS case studies with seven editorial chapters, about, long-form guide, contact and 404. Grain, pixel wipe, parallax, marquee and text reveals come from @navin_hill/ui-studio-motion; copy, media and navigation live in replaceable content slots.",
        "packages/templates/src/templates/morph/index.tsx",
        [mkDemo("template-morph", "showcase/templates#morph")],
      ),
      mkItem(
        "morrow",
        "Morrow",
        "Strategy and operations consultancy template converted from a Framer archive project, covering all 36 source routes in 15 pages: home, about, services with CMS service detail, work with CMS case studies, company-size pricing, insights with article pages, careers with open roles, contact form, privacy and terms, and 404. Copy, media and navigation live in replaceable content slots; motion comes from @navin_hill/ui-studio-motion.",
        "packages/templates/src/templates/morrow/index.tsx",
        [mkDemo("template-morrow", "showcase/templates#morrow")],
      ),
      mkItem(
        "wedding",
        "Wedding",
        "Editorial wedding invitation and celebration weekend template with ceremony details, itinerary, travel hotels, RSVP form, FAQ, design system page, and 404. Compatible with both Website and Wedding Planner Studio archetypes.",
        "packages/templates/src/templates/wedding/index.tsx",
        [mkDemo("template-wedding", "showcase/templates#wedding")],
      ),
      mkItem(
        "fin",
        "Fin",
        "High-contrast fintech product landing template featuring telemetry counters, interactive metric cards, infrastructure benchmarks, founder stories, and 404.",
        "packages/templates/src/templates/fin/index.tsx",
        [mkDemo("template-fin", "showcase/templates#fin")],
      ),
      mkItem(
        "mucho",
        "Mucho",
        "Vibrant hospitality and culinary restaurant template with menu highlights, catering showcase, reservation flow, FAQ, privacy/terms legal pages, and 404.",
        "packages/templates/src/templates/mucho/index.tsx",
        [mkDemo("template-mucho", "showcase/templates#mucho")],
      ),
      mkItem(
        "listening-room",
        "Listening Room",
        "Editorial audio and vinyl listening-room portfolio template integrating harvested PreviewPlayer and MenuDock components alongside an interactive listening guide and 404.",
        "packages/templates/src/templates/listening-room/index.tsx",
        [mkDemo("template-listening-room", "showcase/templates#listening-room")],
      ),
      mkItem(
        "terminal",
        "Terminal",
        "Developer portfolio and writing template built around harvested WindowFrame and NotFoundTerminal components with CMS articles and keyboard-friendly chrome.",
        "packages/templates/src/templates/terminal/index.tsx",
        [mkDemo("template-terminal", "showcase/templates#terminal")],
      ),
      mkItem(
        "forma",
        "Forma",
        "Minimalist product designer portfolio with interactive work index, tokenized project diagrams, CMS case-study detail pages, and 404.",
        "packages/templates/src/templates/forma/index.tsx",
        [mkDemo("template-forma", "showcase/templates#forma")],
      ),
      mkItem(
        "amber",
        "Amber",
        "Photography and creative direction portfolio with editorial typography, 9 CMS project case studies, about and contact pages, and 404.",
        "packages/templates/src/templates/amber/index.tsx",
        [mkDemo("template-amber", "showcase/templates#amber")],
      ),
      mkItem(
        "stubwork",
        "Stubwork",
        "Design studio template integrating harvested CaseStack and TileField components with 8 CMS work case studies, studio overview, design system page, and 404.",
        "packages/templates/src/templates/stubwork/index.tsx",
        [mkDemo("template-stubwork", "showcase/templates#stubwork")],
      ),
      mkItem(
        "dentao",
        "Dentao",
        "Modern dental clinic and healthcare template integrating harvested SectionVideo clinic tour, 4 CMS service pages, 7 blog articles, about, contact, and 404.",
        "packages/templates/src/templates/dentao/index.tsx",
        [mkDemo("template-dentao", "showcase/templates#dentao")],
      ),
      mkItem(
        "alba",
        "Alba",
        "Architectural practice template with ImageCurtain reveals, 6 CMS architectural projects, 7 journal essays, studio profile, contact, privacy, and 404.",
        "packages/templates/src/templates/alba/index.tsx",
        [mkDemo("template-alba", "showcase/templates#alba")],
      ),
      mkItem(
        "sterling",
        "Sterling",
        "Executive business consulting template covering 9 routes: home, about, services, 5 CMS case studies, 5 insight articles, contact, and 404.",
        "packages/templates/src/templates/sterling/index.tsx",
        [mkDemo("template-sterling", "showcase/templates#sterling")],
      ),
      mkItem(
        "kalmo",
        "Kalmo",
        "Scandinavian craft furniture storefront integrating harvested HeroGallery and StoreCartDrawer with 12 CMS products, finish selectors, rooms showcase, journal, info docs, and 404. Compatible with Store and Website archetypes.",
        "packages/templates/src/templates/kalmo/index.tsx",
        [mkDemo("template-kalmo", "showcase/templates#kalmo")],
      ),
    ],
  },
]

const templatesGroup: StudioGroup = {
  id: "templates",
  title: "Templates",
  description: "Full-page site templates with replaceable copy, media and navigation slots, built on semantic theme tokens and the curated motion library.",
  subgroups: templatesSubgroups,
  items: collectItems(templatesSubgroups),
}

// ---------------------------------------------------------------------------
// Backgrounds Group
// ---------------------------------------------------------------------------

const backgroundsSubgroups: CatalogSubgroup[] = [
  {
    id: "bg-gradients",
    title: "Gradients & Atmosphere",
    items: [
      mkItem("background-canvas", "Background Canvas", "Composable layered background surface switcher reactive to active theme tokens.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-canvas", "showcase/backgrounds#background-canvas")]),
      mkItem("aurora", "Aurora", "Flowing northern-lights ribbon gradients derived from accent and chart hues.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-aurora", "showcase/backgrounds#aurora")]),
      mkItem("fog", "Ambient Fog", "Soft drifting atmospheric mist layers for subtle surface depth.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-fog", "showcase/backgrounds#fog")]),
      mkItem("gradient", "Conic Gradient", "Smooth rotating fluid conic gradient synchronized to theme colors.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-gradient", "showcase/backgrounds#gradient")]),
      mkItem("mesh-gradient", "Mesh Gradient", "Organic multi-orb blending mesh gradient reacting to light and dark modes.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-mesh-gradient", "showcase/backgrounds#mesh-gradient")]),
    ],
  },
  {
    id: "bg-patterns",
    title: "Geometric Patterns",
    items: [
      mkItem("dot-pattern", "Dot Pattern", "Radial-masked architectural dot grid ideal for hero backdrops and canvases.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-dot-pattern", "showcase/backgrounds#dot-pattern")]),
      mkItem("grid-pattern", "Grid Pattern", "Interactive cell-highlighting architectural grid surface.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-grid-pattern", "showcase/backgrounds#grid-pattern")]),
    ],
  },
  {
    id: "bg-procedural",
    title: "Procedural & Canvas",
    items: [
      mkItem("beams", "Light Beams", "Volumetric diagonal sweeping light beams for high-contrast sections.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-beams", "showcase/backgrounds#beams")]),
      mkItem("matrix", "Digital Matrix", "Live HTML5 Canvas cascading glyph rain tinted to active theme accents.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-matrix", "showcase/backgrounds#matrix")]),
      mkItem("particles", "Particle Network", "Interactive constellation particle network with dynamic proximity links.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-particles", "showcase/backgrounds#particles")]),
      mkItem("starfield", "Warp Starfield", "Depth-projected 3D starfield canvas with adjustable cruise and warp speeds.", "src/showcase/backgrounds/backgrounds-suite.tsx", [mkDemo("bg-starfield", "showcase/backgrounds#starfield")]),
    ],
  },
]

const backgroundsGroup: StudioGroup = {
  id: "backgrounds",
  title: "Backgrounds",
  description: "Token-reactive animated gradients, geometric patterns, and procedural canvas backgrounds.",
  subgroups: backgroundsSubgroups,
  items: collectItems(backgroundsSubgroups),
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

export type CuratedKind = "builders" | "shells" | "icons" | "blocks" | "app-shells" | "ascii"
export type StudioGroup = CatalogGroup & { kind?: CuratedKind }

const rawUpstream = catalog.groups as StudioGroup[]
const upstreamComponents = rawUpstream.find((g) => g.id === "components")!
const upstreamCharts = rawUpstream.find((g) => g.id === "charts")!
const rawCurated = (curated as unknown as { groups: StudioGroup[] }).groups
const curatedById = new Map(rawCurated.map((g) => [g.id, g]))

const { componentsGroup, aiUpstreamItems } = buildComponentsGroup(upstreamComponents)
const chartsGroup = buildChartsGroup(upstreamCharts)
const aiGroup = buildAiGroup(aiUpstreamItems)

const baseForms = curatedById.get("forms")!
const formsSubgroups: CatalogSubgroup[] = [
  {
    id: "forms-patterns",
    title: "Forms",
    items: [
      ...baseForms.items.filter((i) => i.name !== "form-hooks"),
      mkItem("form-with-checkbox", "Checkbox Form", "Multi-select checklist form with Zod validation and live submission summary.", "src/showcase/examples/forms-tabs-accordions.tsx", [mkDemo("ex-form-checkbox", "showcase/examples#form-with-checkbox")]),
      mkItem("form-with-mixed-controls", "Mixed Controls Form", "Combined text input, select menu, toggle switch, and checkbox workspace form.", "src/showcase/examples/forms-tabs-accordions.tsx", [mkDemo("ex-form-mixed", "showcase/examples#form-with-mixed-controls")]),
      mkItem("form-with-radio-buttons", "Radio Selection Form", "Radio group notification cadence selector with structured validation.", "src/showcase/examples/forms-tabs-accordions.tsx", [mkDemo("ex-form-radio", "showcase/examples#form-with-radio-buttons")]),
      mkItem("form-with-switch", "Switch Settings Form", "Toggle switches panel for managing workspace preferences.", "src/showcase/examples/forms-tabs-accordions.tsx", [mkDemo("ex-form-switch", "showcase/examples#form-with-switch")]),
    ],
  },
  {
    id: "hooks-library",
    title: "Hooks",
    items: [
      ...baseForms.items.filter((i) => i.name === "form-hooks"),
      mkItem("hooks-state-storage", "State & Storage Hooks", "Reactive boolean, toggle, counter, step, map, localStorage, and sessionStorage hooks.", "src/showcase/hooks/shadcn-hooks.ts", [mkDemo("hooks-state-storage", "showcase/hooks#state-storage")]),
      mkItem("hooks-timing-debounce", "Timing & Debounce Hooks", "Countdown, interval, timeout, debounced value, and debounced callback utilities.", "src/showcase/hooks/shadcn-hooks.ts", [mkDemo("hooks-timing-debounce", "showcase/hooks#timing-debounce")]),
      mkItem("hooks-dom-viewport", "DOM & Viewport Hooks", "Hover, pointer tracking, outside click, resize observer, intersection observer, and media query hooks.", "src/showcase/hooks/shadcn-hooks.ts", [mkDemo("hooks-dom-viewport", "showcase/hooks#dom-viewport")]),
      mkItem("hooks-browser-lifecycle", "Browser & Lifecycle Hooks", "Clipboard copy, document title, dark mode, scroll lock, script loader, and lifecycle utilities.", "src/showcase/hooks/shadcn-hooks.ts", [mkDemo("hooks-browser-lifecycle", "showcase/hooks#browser-lifecycle")]),
    ],
  },
]

const formsGroup: StudioGroup = {
  ...baseForms,
  description: "Production React Hook Form and Zod form patterns alongside reusable React state, DOM, and lifecycle hooks.",
  subgroups: formsSubgroups,
  items: collectItems(formsSubgroups),
}

const baseBlocks = curatedById.get("blocks")!
const blockByName = new Map(baseBlocks.items.map((i) => [i.name, i]))
const pickBlock = (...names: string[]) => names.map((n) => blockByName.get(n)).filter((i): i is CatalogItem => Boolean(i))

const galleryItems: CatalogItem[] = [
  mkItem("gallery-carousel-3d", "3D Carousel Gallery", "Perspective 3D prism carousel gallery with smooth directional cycling.", "src/showcase/blocks/gallery-blocks.tsx", [mkDemo("block-gallery-3d", "showcase/blocks#gallery-carousel-3d")]),
  mkItem("gallery-carousel-vertical", "Vertical Carousel Gallery", "Vertical thumbnail rail paired with a focused preview stage.", "src/showcase/blocks/gallery-blocks.tsx", [mkDemo("block-gallery-vertical", "showcase/blocks#gallery-carousel-vertical")]),
  mkItem("gallery-app-screens", "App Screens Showcase", "Device-framed interactive application screen gallery.", "src/showcase/blocks/gallery-blocks.tsx", [mkDemo("block-gallery-apps", "showcase/blocks#gallery-app-screens")]),
  mkItem("gallery-carousel", "Slide Carousel Gallery", "Horizontal slide gallery with autoplay controls and pagination indicators.", "src/showcase/blocks/gallery-blocks.tsx", [mkDemo("block-gallery-carousel", "showcase/blocks#gallery-carousel")]),
  mkItem("gallery-coverflow", "Coverflow Gallery", "Perspective Coverflow media browser with centered active card emphasis.", "src/showcase/blocks/gallery-blocks.tsx", [mkDemo("block-gallery-coverflow", "showcase/blocks#gallery-coverflow")]),
]

const blocksSubgroups: CatalogSubgroup[] = [
  {
    id: "blocks-marketing",
    title: "Marketing & Editorial",
    items: pickBlock("marketing-sections", "changelog"),
  },
  {
    id: "blocks-auth",
    title: "Authentication",
    items: [
      mkItem("auth-card", "Auth Card", "Sign-in, sign-up, and verification code authentication card with stacked, inline, and grid provider buttons plus split media layout.", "src/showcase/boardui/application-suite.tsx", [
        mkDemo("bui-auth-card", "showcase/boardui#auth-card"),
      ]),
    ],
  },
  {
    id: "blocks-galleries",
    title: "Galleries & Media",
    items: [...pickBlock("media-gallery"), ...galleryItems],
  },
  {
    id: "blocks-productivity",
    title: "Productivity & Canvas",
    items: pickBlock("kanban-board", "node-workflow", "network-graph"),
  },
]

const blocksGroup: StudioGroup = {
  ...baseBlocks,
  description: "Composed product, authentication, media gallery, marketing, and canvas blocks built on design system primitives.",
  subgroups: blocksSubgroups,
  items: collectItems(blocksSubgroups),
}

const baseApps = curatedById.get("apps")!
const SAAS_APP_NAMES = new Set([
  "installer",
  "mission-control",
  "mail-app",
  "messages-app",
  "ide-workbench-app",
  "kanban-tasks-app",
  "invoice-builder-app",
  "analytics-crm-app",
  "finance-ops-app",
  "workflow-graph-studio-app",
])
const appsSubgroups: CatalogSubgroup[] = [
  {
    id: "apps-saas",
    title: "SaaS & Productivity",
    items: baseApps.items.filter((i) => SAAS_APP_NAMES.has(i.name)),
  },
  {
    id: "apps-events",
    title: "Event & Celebration",
    items: baseApps.items.filter((i) => !SAAS_APP_NAMES.has(i.name)),
  },
]
const appsGroup: StudioGroup = {
  ...baseApps,
  subgroups: appsSubgroups,
  items: collectItems(appsSubgroups),
}

const buildersGroup = curatedById.get("builders")!
const shellsGroup = curatedById.get("shells")!

// Icons Group — Organized into Industry-Standard Sets (Full Open-Source Iconify Libraries + All-Icon Search)
const iconsSubgroups: CatalogSubgroup[] = [
  {
    id: "icons-ui",
    title: "Interface & Product",
    items: [
      mkItem("lucide", "Lucide", "Crisp, consistent stroke icons crafted for modern product interfaces and shadcn primitives.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-lucide", "showcase/icons#lucide")]),
      mkItem("phosphor", "Phosphor", "Flexible interface family spanning six distinct weights from thin to duotone and filled.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-phosphor", "showcase/icons#phosphor")]),
      mkItem("tabler", "Tabler", "Comprehensive open-source UI icon suite covering dashboards, commerce, hospitality, and tools.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-tabler", "showcase/icons#tabler")]),
      mkItem("iconoir", "Iconoir", "Clean minimalist icons designed on a uniform 24-pixel grid for web and mobile products.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-iconoir", "showcase/icons#iconoir")]),
    ],
  },
  {
    id: "icons-industries",
    title: "Industry & Domain",
    items: [
      mkItem("healthicons", "Health & Medical", "Clinical, hospital, pharmacy, diagnostic, anatomy, and public health icons built for healthcare software.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-healthicons", "showcase/icons#healthicons")]),
      mkItem("temaki", "Retail, Dining & Venues", "Rich point-of-interest icons spanning retail storefronts, restaurants, beverages, hospitality, and civic services.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-temaki", "showcase/icons#temaki")]),
      mkItem("maki", "Hospitality & Wayfinding", "Clean cartographic symbols for food and drink, lodging, transit, parks, retail, and navigation.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-maki", "showcase/icons#maki")]),
      mkItem("meteocons", "Weather & Climate", "Detailed atmospheric, forecast, temperature, and meteorological icons in outline and filled styles.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-meteocons", "showcase/icons#meteocons")]),
    ],
  },
  {
    id: "icons-color-emoji",
    title: "Color & Emoji",
    items: [
      mkItem("fluent-color", "Fluent Color", "Full-color product and business icons suited for dashboards, onboarding, and retail workflows.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-fluent-color", "showcase/icons#fluent-color")]),
      mkItem("fluent-emoji-flat", "Fluent Emoji", "Complete flat multicolor emoji library covering food, beverages, retail, travel, objects, and expressions.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-fluent-emoji-flat", "showcase/icons#fluent-emoji-flat")]),
    ],
  },
  {
    id: "icons-brands-dev",
    title: "Brands, Code & Flags",
    items: [
      mkItem("simple-icons", "Brand Marks", "Monochrome vector marks for thousands of technology, payment, commerce, and social brands.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-simple-icons", "showcase/icons#simple-icons")]),
      mkItem("devicon", "Developer & Tech", "Programming languages, frameworks, databases, and cloud infrastructure icons.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-devicon", "showcase/icons#devicon")]),
      mkItem("circle-flags", "Country Flags", "Circular country, regional, and language flags for global checkout and localization.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-circle-flags", "showcase/icons#circle-flags")]),
    ],
  },
]

const iconsGroup: StudioGroup = {
  id: "icons",
  kind: "icons",
  title: "Icons",
  description: "Full open-source icon libraries covering product UI, healthcare, retail, dining, weather, emoji, brands, developer tools, and flags.",
  subgroups: iconsSubgroups,
  items: [
    mkItem("all-icons", "Search All Icons", "Search across every open-source icon library by keyword or industry category with instant copy.", "src/showcase/icons/IconPage.tsx", [mkDemo("icons-all-icons", "showcase/icons#all-icons")]),
    ...collectItems(iconsSubgroups),
  ],
}

const asciiSubgroups: CatalogSubgroup[] = [
  {
    id: "ascii-scenes-group",
    title: "Scenes & Landmarks",
    items: [
      mkItem("ascii-scenes", "Scenes & Landmarks", "Procedural world landmarks, horizons, weather, and atmospheric animated ASCII scenes.", "src/showcase/ascii/AsciiShowcase.tsx", [mkDemo("ascii-scenes", "showcase/ascii#scenes")]),
    ],
  },
  {
    id: "ascii-components-group",
    title: "Components & Widgets",
    items: [
      mkItem("ascii-components", "Components & Widgets", "Animated ASCII UI controls, clocks, gauges, progress bars, split-flap displays, and kinetic type.", "src/showcase/ascii/AsciiShowcase.tsx", [mkDemo("ascii-components", "showcase/ascii#components")]),
    ],
  },
  {
    id: "ascii-charts-group",
    title: "Charts & Telemetry",
    items: [
      mkItem("ascii-charts", "Charts & Telemetry", "Sparklines, bar charts, candlesticks, heatmaps, CPU meters, radars, and git graphs in ASCII.", "src/showcase/ascii/AsciiShowcase.tsx", [mkDemo("ascii-charts", "showcase/ascii#charts")]),
    ],
  },
  {
    id: "ascii-logos-group",
    title: "Logos, Brands & Distros",
    items: [
      mkItem("ascii-logos", "Logos, Brands & Distros", "Programming languages, developer platforms, cloud brands, and Linux distribution marks in ASCII.", "src/showcase/ascii/AsciiShowcase.tsx", [mkDemo("ascii-logos", "showcase/ascii#logos")]),
    ],
  },
  {
    id: "ascii-generative-group",
    title: "3D, Physics, Nature & FX",
    items: [
      mkItem("ascii-generative", "3D, Physics, Nature & FX", "3D geometry, space, physics simulations, creatures, objects, and generative shaders in ASCII.", "src/showcase/ascii/AsciiShowcase.tsx", [mkDemo("ascii-generative", "showcase/ascii#generative")]),
    ],
  },
]

const asciiGroup: StudioGroup = {
  id: "ascii",
  kind: "ascii",
  title: "ASCII",
  description: "246 animated ASCII scenes, UI widgets, charts, logos, distros, and generative pieces powered by @navin_hill/ascii.",
  subgroups: asciiSubgroups,
  items: collectItems(asciiSubgroups),
}

/**
 * Helper to look up the breadcrumb subgroup path for any catalog item.
 */
export function findSubgroupPath(group: StudioGroup, itemName: string): string[] {
  const walk = (subs: CatalogSubgroup[] | undefined, trail: string[]): string[] | null => {
    if (!subs) return null
    for (const s of subs) {
      if (s.items?.some((it) => it.name === itemName)) return [...trail, s.title]
      const nested = walk(s.subgroups, [...trail, s.title])
      if (nested) return nested
    }
    return null
  }
  return walk(group.subgroups, []) ?? []
}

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
  templatesGroup,
  shellsGroup,
  appsGroup,
  iconsGroup,
  asciiGroup,
]
