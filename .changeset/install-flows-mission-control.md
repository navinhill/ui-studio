---
"@navin_hill/contracts": minor
"@navin_hill/cli": minor
---

Install flows, staged capabilities, Domain Studios and Mission Control.

- `@navin_hill/contracts`: 6 project archetypes, 16 capability ports with a 3-state lifecycle (`absent | staged | enabled`), `per-profile | shared` scope, adapters, env requirements, mock/hidden fallbacks and dependency rules; 12 horizontal apps; `wedding-planner` Domain Studio (+13 domain apps); 5 website templates + suggested theme presets; legacy-compatible `NavinConfig` extension; `resolveCapabilities`, `effectiveCoreAdapters`, `resolveProjectApps`, `planPackages`, `setCapability`, `mergeConfigs`, `applyArchetypeDefaults`, `installFlowIssues`; deterministic `renderNavinConfigSource` / `renderEnvExample` renderers shared by the CLI and Studio GUI.
- `@navin_hill/cli`: `navin init` scaffolds runnable projects for every archetype and mode (React Project Console + Hono server API, real ui-studio template websites, headless tool API/MCP/CLI) with flavors, domain studios, apps, templates, authoring mode, capability specs, Pattern A profiles and a 3-tier `--interactive` wizard; `navin add|enable|stage|remove` mutate the lifecycle with alias/wrapper resolution and `--force` guards; `navin profile add|list`, `navin scaffold`, capability-aware `navin doctor` and profile-aware `navin migrate`.
