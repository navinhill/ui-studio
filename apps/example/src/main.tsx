import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App.tsx";
import type { AppBackend } from "./backend.ts";
import "./index.css";

async function resolveBackend(): Promise<AppBackend> {
  const configured = import.meta.env.VITE_BACKEND;
  if (configured === "http") {
    const { createHttpBackend } = await import("./http-backend.ts");
    return createHttpBackend();
  }
  const { createBrowserBackend } = await import("./browser-backend.ts");
  return createBrowserBackend();
}

async function boot() {
  const container = document.getElementById("root");
  if (!container) throw new Error("Missing #root element");
  const root = createRoot(container);
  try {
    const backend = await resolveBackend();
    root.render(
      <StrictMode>
        <App backend={backend} />
      </StrictMode>,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    root.render(
      <div className="bg-background text-foreground grid min-h-screen place-items-center p-6">
        <div className="border-destructive/40 bg-card grid max-w-md gap-2 rounded-[var(--ui-radius-panel,var(--radius-xl))] border p-4">
          <h1 className="text-sm font-semibold">Could not start the example</h1>
          <p className="text-muted-foreground text-xs">{message}</p>
        </div>
      </div>,
    );
  }
}

void boot();
