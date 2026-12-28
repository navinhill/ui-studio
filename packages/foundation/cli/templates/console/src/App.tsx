import { useEffect, useMemo, useState } from "react";

import { AppHost } from "./apps/AppHost";
import { PROJECT, type GeneratedApp } from "./generated";
import { Icon, appIcon, type IconName } from "./icons";
import { applyThemePreset, MODE_KEY, PRESET_KEY, presetChoices } from "./theme";
import { useLiveStatus } from "./useLiveStatus";
import { Capabilities } from "./views/Capabilities";
import { Runtime } from "./views/Runtime";
import { ThemeStudio } from "./views/ThemeStudio";

type Route =
  | { name: "capabilities" }
  | { name: "runtime" }
  | { name: "theme" }
  | { name: "app"; appId: string };

const SYSTEM_NAV: { route: Exclude<Route["name"], "app">; label: string; icon: IconName }[] = [
  { route: "capabilities", label: "Capabilities", icon: "capabilities" },
  { route: "runtime", label: "Runtime", icon: "runtime" },
  { route: "theme", label: "Theme Studio", icon: "theme" },
];

function defaultRoute(): Route {
  return PROJECT.defaultApp ? { name: "app", appId: PROJECT.defaultApp } : { name: "capabilities" };
}

function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, "");
  const [head, tail] = clean.split("/");
  if (head === "apps" && tail) return { name: "app", appId: decodeURIComponent(tail) };
  if (head === "capabilities" || head === "runtime" || head === "theme") return { name: head };
  return defaultRoute();
}

function initialDark(): boolean {
  const stored = localStorage.getItem(MODE_KEY);
  if (stored === "dark") return true;
  if (stored === "light") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

function initialPreset(): string {
  return localStorage.getItem(PRESET_KEY) ?? PROJECT.theme;
}

export function App() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const [preset, setPreset] = useState(initialPreset);
  const [dark, setDark] = useState(initialDark);
  const choices = useMemo(presetChoices, []);
  const live = useLiveStatus(PROJECT.hasServer);

  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    applyThemePreset(preset, dark);
    localStorage.setItem(PRESET_KEY, preset);
    localStorage.setItem(MODE_KEY, dark ? "dark" : "light");
  }, [preset, dark]);

  const navigate = (next: Route) => {
    const hash =
      next.name === "app" ? `#/apps/${encodeURIComponent(next.appId)}` : `#/${next.name}`;
    if (window.location.hash === hash) setRoute(next);
    else window.location.hash = hash;
  };

  const appGroups = useMemo(() => {
    const groups: { label: string; apps: GeneratedApp[] }[] = [];
    for (const app of PROJECT.apps) {
      const existing = groups.find((group) => group.label === app.group);
      if (existing) existing.apps.push(app);
      else groups.push({ label: app.group, apps: [app] });
    }
    return groups;
  }, []);

  const activeApp = route.name === "app" ? PROJECT.apps.find((app) => app.id === route.appId) : undefined;
  const pageTitle =
    route.name === "capabilities"
      ? "Capabilities"
      : route.name === "runtime"
        ? "Runtime"
        : route.name === "theme"
          ? "Theme Studio"
          : activeApp?.label ?? "Not found";
  const home = defaultRoute();
  const goHome = () => navigate(home);

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Project navigation">
        <a className="brand" href={home.name === "app" ? `#/apps/${encodeURIComponent(home.appId)}` : `#/${home.name}`} onClick={(event) => { event.preventDefault(); goHome(); }}>
          <span className="brand-mark" aria-hidden="true">n_h</span>
          <span className="brand-name">{PROJECT.name}</span>
        </a>

        {appGroups.map((group) => (
          <nav key={group.label} className="nav-section" aria-label={group.label}>
            <div className="nav-label">{group.label}</div>
            {group.apps.map((app) => (
              <button
                key={app.id}
                type="button"
                className="nav-item"
                aria-current={route.name === "app" && route.appId === app.id ? "page" : undefined}
                onClick={() => navigate({ name: "app", appId: app.id })}
              >
                <Icon name={appIcon(app.id, app.group)} />
                <span className="grow">{app.label}</span>
              </button>
            ))}
          </nav>
        ))}

        <nav className="nav-section" aria-label="System">
          <div className="nav-label">System</div>
          {SYSTEM_NAV.map((item) => (
            <button
              key={item.route}
              type="button"
              className="nav-item"
              aria-current={route.name === item.route ? "page" : undefined}
              onClick={() => navigate({ name: item.route } as Route)}
            >
              <Icon name={item.icon} />
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <h1>{pageTitle}</h1>
          <div className="topbar-actions">
            <select
              className="select"
              aria-label="Theme preset"
              value={preset}
              onChange={(event) => setPreset(event.target.value)}
            >
              {choices.some((choice) => choice.id === preset) ? null : <option value={preset}>{preset}</option>}
              {choices.map((choice) => (
                <option key={choice.id} value={choice.id}>
                  {choice.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-icon btn-ghost"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => setDark((value) => !value)}
            >
              <Icon name={dark ? "sun" : "moon"} />
            </button>
          </div>
        </header>

        <main className="content">
          {route.name === "capabilities" ? <Capabilities /> : null}
          {route.name === "runtime" ? <Runtime live={live} /> : null}
          {route.name === "theme" ? <ThemeStudio preset={preset} onPreset={setPreset} /> : null}
          {route.name === "app" ? <AppHost app={activeApp} /> : null}
        </main>
      </div>
    </div>
  );
}
