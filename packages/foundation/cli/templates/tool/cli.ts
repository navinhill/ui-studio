#!/usr/bin/env node
/**
 * Minimal headless CLI for this navin tool project.
 * Usage: pnpm cli status | capabilities | health | help
 */
const baseUrl = (process.env.API_URL ?? `http://127.0.0.1:${process.env.PORT ?? __DEFAULT_PORT__}`).replace(/\/$/, "");

const HELP = `__NAME__ - headless tool project

Usage:
  pnpm cli status            Print /api/project/status from the running API
  pnpm cli health            Check /api/project/health
  pnpm cli help              Show this message

Start the API with: pnpm start (or pnpm dev)`;

async function getJson(path: string): Promise<unknown> {
  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
  return response.json();
}

const raw = process.argv[2];
const command = !raw || raw === "--" ? (process.argv[3] ?? "help") : raw;

async function main(): Promise<void> {
  if (command === "help" || command === "--help" || command === "-h") {
    console.log(HELP);
    return;
  }
  if (command === "health") {
    console.log(JSON.stringify(await getJson("/api/project/health"), null, 2));
    return;
  }
  if (command === "status" || command === "capabilities") {
    const status = (await getJson("/api/project/status")) as {
      name: string;
      checkedAt: string;
      capabilities: Array<{ id: string; state: string; adapter: string; activeAdapter: string; scope: string; packages: string[] }>;
      apps: string[];
    };
    if (command === "capabilities") {
      console.log(`capabilities for ${status.name}:`);
      for (const capability of status.capabilities) {
        console.log(
          `  ${capability.id.padEnd(15)} ${capability.state.padEnd(8)} ${capability.adapter.padEnd(12)} serving=${capability.activeAdapter} (${capability.scope})`,
        );
      }
      return;
    }
    console.log(JSON.stringify(status, null, 2));
    return;
  }
  console.error(`Unknown command "${command}". Run: pnpm cli help`);
  process.exitCode = 2;
}

main().catch((error: unknown) => {
  console.error(`Cannot reach ${baseUrl}: ${error instanceof Error ? error.message : String(error)}`);
  console.error("Start the API first: pnpm start");
  process.exitCode = 1;
});