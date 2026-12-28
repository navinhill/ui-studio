import {
  ARCHETYPES,
  CAPABILITY_PORTS,
  DOMAIN_STUDIOS,
  HORIZONTAL_APPS,
  templatesForArchetype,
  type NavinAuthoring,
} from "@navin_hill/contracts";

import { parseCapabilitySpec, type CapabilityPatchSpec } from "./capabilities.ts";
import type { InitOptions } from "./init.ts";

export type Ask = (question: string) => Promise<string>;

let printer: (line: string) => void = console.log;

function parseSelection(input: string, count: number): number[] {
  const trimmed = input.trim();
  if (!trimmed) return [];
  const picked = new Set<number>();
  for (const part of trimmed.split(/[,\s]+/)) {
    if (!part) continue;
    if (part.includes("-")) {
      const [startText, endText] = part.split("-");
      const start = Number(startText);
      const end = Number(endText);
      if (Number.isInteger(start) && Number.isInteger(end)) {
        for (let i = Math.min(start, end); i <= Math.max(start, end); i += 1) if (i >= 1 && i <= count) picked.add(i);
      }
    } else {
      const value = Number(part);
      if (Number.isInteger(value) && value >= 1 && value <= count) picked.add(value);
    }
  }
  return [...picked].sort((a, b) => a - b);
}

function printOptions(title: string, options: readonly { label: string; hint?: string }[]): void {
  printer(`\n${title}`);
  options.forEach((option, index) => {
    printer(`  ${String(index + 1).padStart(2)}. ${option.label}${option.hint ? ` — ${option.hint}` : ""}`);
  });
}

async function chooseOne(ask: Ask, title: string, options: readonly { label: string; hint?: string }[], defaultIndex = 0): Promise<number> {
  printOptions(title, options);
  const answer = (await ask(`Choose [${defaultIndex + 1}]: `)).trim();
  if (!answer) return defaultIndex;
  const number = Number(answer);
  if (Number.isInteger(number) && number >= 1 && number <= options.length) return number - 1;
  return defaultIndex;
}

async function chooseMany(ask: Ask, title: string, options: readonly { label: string; hint?: string }[], defaultIndices: number[] = []): Promise<number[]> {
  printOptions(title, options);
  const hint = defaultIndices.length > 0 ? defaultIndices.map((index) => index + 1).join(",") : "none";
  const answer = (await ask(`Select numbers (comma separated, ranges ok) [${hint}]: `)).trim();
  if (!answer) return defaultIndices;
  if (answer === "none" || answer === "0") return [];
  return parseSelection(answer, options.length);
}

/**
 * Tier 1 (intent cards) + Tier 2 (capability drawer) + Tier 3 (summary + generate) wizard shared by
 * `navin init --interactive`. Returns InitOptions overrides for initCommand.
 */
export async function runInitWizard(cwd: string, ask: Ask, print: (line: string) => void = console.log): Promise<InitOptions> {
  printer = print;
  const archetypeIndex = await chooseOne(
    ask,
    "Tier 1 · Step 1 — Archetype",
    ARCHETYPES.map((archetype) => ({ label: archetype.label, hint: archetype.description })),
    0,
  );
  const archetype = ARCHETYPES[archetypeIndex]!;
  const flavorIndex = await chooseOne(
    ask,
    `Tier 1 · Step 2 — ${archetype.label} flavor`,
    archetype.flavors.map((flavor) => ({ label: flavor.label, hint: flavor.description })),
    0,
  );
  const flavor = archetype.flavors[flavorIndex]!;

  let studio: string | undefined;
  if (archetype.id === "studio") {
    const studioIndex = await chooseOne(
      ask,
      "Tier 1 · Step 2b — Domain Studio",
      DOMAIN_STUDIOS.map((entry) => ({ label: entry.label, hint: entry.description })),
      0,
    );
    studio = DOMAIN_STUDIOS[studioIndex]!.id;
  }

  const modes: ("browser" | "local" | "cloud" | "static" | "hybrid")[] = ["browser", "local", "cloud", "static", "hybrid"];
  const defaultMode = archetype.defaultMode;
  const modeIndex = await chooseOne(
    ask,
    "Tier 1 · Step 3 — Runtime mode",
    modes.map((mode) => ({
      label: mode,
      hint:
        mode === "browser"
          ? "in-tab PGlite (idb://) + authless, zero accounts"
          : mode === "local"
            ? "PGlite file + local server, zero accounts"
            : mode === "cloud"
              ? "managed database + public HTTPS + provider env"
              : mode === "static"
                ? "no database, content files, pure static build"
                : "local first, sync to cloud later (experimental)",
    })),
    modes.indexOf(defaultMode),
  );
  const mode = modes[modeIndex]!;

  let template: string | undefined;
  const compatibleTemplates = templatesForArchetype(archetype.id);
  if (compatibleTemplates.length > 0) {
    if (archetype.id === "website") {
      const templateIndex = await chooseOne(
        ask,
        "Tier 1 · Step 3b — Built-in site template",
        compatibleTemplates.map((entry) => ({ label: entry.slug, hint: `${entry.name} (${entry.category})` })),
        Math.max(0, flavor.template ? compatibleTemplates.findIndex((entry) => entry.slug === flavor.template) : 0),
      );
      template = compatibleTemplates[templateIndex]!.slug;
    } else {
      const options = [
        { label: "(none)", hint: "no attached site template" },
        ...compatibleTemplates.map((entry) => ({ label: entry.slug, hint: `${entry.name} (${entry.category})` })),
      ];
      const templateIndex = await chooseOne(ask, "Tier 1 · Step 3b — Optional site template", options, 0);
      if (templateIndex > 0) template = compatibleTemplates[templateIndex - 1]!.slug;
    }
  }

  const appPool = HORIZONTAL_APPS;
  const defaultAppIndices = archetype.defaultApps.map((id) => appPool.findIndex((app) => app.id === id)).filter((index) => index >= 0);
  const appIndices = await chooseMany(
    ask,
    archetype.id === "studio" ? "Tier 1 · Step 4 — Optional horizontal apps" : "Tier 1 · Step 4 — Apps",
    appPool.map((app) => ({ label: app.label, hint: `${app.group} · ${app.description}` })),
    defaultAppIndices,
  );
  const apps = [...new Set(appIndices.map((index) => appPool[index]!.id))];

  // Tier 2 — capability drawer: choose which ports to touch (defaults come from the archetype).
  const defaults = archetype.capabilities;
  const capabilityIndices = await chooseMany(
    ask,
    "Tier 2 · Capability drawer — customize adapters/states (blank keeps archetype defaults)",
    CAPABILITY_PORTS.map((port) => ({
      label: `${port.label} (default ${defaults[port.id].state}${defaults[port.id].scope === "shared" ? ", shared" : ""})`,
      hint: port.description,
    })),
    [],
  );
  const capabilities: CapabilityPatchSpec[] = [];
  for (const index of capabilityIndices) {
    const port = CAPABILITY_PORTS[index]!;
    printer(`\n  ${port.label}`);
    const stateAnswer = (await ask(`    State absent|staged|enabled [${defaults[port.id].state}]: `)).trim() || defaults[port.id].state;
    const adapterDefault = defaults[port.id].adapter ?? port.defaultAdapter;
    const adapterAnswer = (await ask(`    Adapter (${port.adapters.map((adapter) => adapter.id).join(" | ")}) [${adapterDefault}]: `)).trim() || adapterDefault;
    const fallbackDefault = defaults[port.id].fallback ?? port.defaultFallback;
    const fallbackAnswer = (await ask(`    Fallback mock|hidden [${fallbackDefault}]: `)).trim() || fallbackDefault;
    const scopeDefault = defaults[port.id].scope ?? "per-profile";
    const scopeAnswer = (await ask(`    Scope per-profile|shared [${scopeDefault}]: `)).trim() || scopeDefault;
    capabilities.push(
      parseCapabilitySpec(`${port.id}=${stateAnswer}:${adapterAnswer}:${fallbackAnswer}@${scopeAnswer}`),
    );
  }

  const authoringDefault = archetype.defaultAuthoring;
  let authoring: NavinAuthoring = authoringDefault;
  if (archetype.id === "studio" || archetype.id === "ui-studio") {
    const choices = ["bundled", "dev-only", "stripped"] as const;
    const authoringIndex = await chooseOne(
      ask,
      "Tier 1 · Step 5 — Authoring Suite",
      [
        { label: "bundled", hint: "ship Workbench + Builders inside the deployed app" },
        { label: "dev-only", hint: "available in development, tree-shaken from production" },
        { label: "stripped", hint: "lean production build without authoring runtime" },
      ],
      choices.indexOf(authoringDefault as (typeof choices)[number]),
    );
    authoring = choices[authoringIndex]!;
  }

  // Tier 3 — confirm + generate
  printer("\nTier 3 · Preflight summary");
  printer(`  archetype=${archetype.id} flavor=${flavor.id} mode=${mode}${studio ? ` studio=${studio}` : ""}${template ? ` template=${template}` : ""}`);
  printer(`  apps=${apps.join(", ") || "(none)"}`);
  printer(`  authoring=${authoring}`);
  printer("  Files: navinhill.config.ts, .env.example, package.json, source, README.md");
  const confirm = (await ask("Write this project? [Y/n]: ")).trim().toLowerCase();
  if (confirm === "n" || confirm === "no") throw new Error("Cancelled.");

  return {
    cwd,
    archetype: archetype.id,
    flavor: flavor.id,
    ...(studio ? { studio } : {}),
    mode,
    ...(template ? { template } : {}),
    apps,
    authoring,
    capabilities,
  };
}