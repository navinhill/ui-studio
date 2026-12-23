import { useState } from "react"
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  FileCode2,
  Folder,
  GitCommit,
  Globe,
  Package,
  Play,
  Terminal as TerminalIcon,
  XCircle,
} from "lucide-react"

import { Badge } from "@/registry/bases/base/ui/badge"
import { Button } from "@/registry/bases/base/ui/button"

// 1. Artifact, Code Block, Sandbox Run & Web Preview
export function AiArtifactSandboxDemo() {
  const [copied, setCopied] = useState(false)
  const [tab, setTab] = useState<"preview" | "code">("preview")
  const [runs, setRuns] = useState(1)
  const code = `export function ThemeBadge() {\n  return (\n    <span className="rounded-full bg-primary px-3 py-1 text-xs text-primary-foreground">\n      n_h Parametric Token Ready\n    </span>\n  )\n}`

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[var(--ui-radius-panel)] border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <Badge variant="outline">Artifact · CodeBlock · SandboxRun · WebPreview</Badge>
          <span className="font-mono text-muted-foreground">ThemeBadge.tsx</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button size="icon-xs" variant={tab === "preview" ? "default" : "outline"} aria-label="Web preview" title="Web preview" aria-pressed={tab === "preview"} onClick={() => setTab("preview")}>
            <Globe className="size-3.5" />
          </Button>
          <Button size="icon-xs" variant={tab === "code" ? "default" : "outline"} aria-label="Code" title="Code" aria-pressed={tab === "code"} onClick={() => setTab("code")}>
            <FileCode2 className="size-3.5" />
          </Button>
          <Button size="icon-xs" variant="outline" aria-label={`Run (${runs})`} title={`Run #${runs}`} onClick={() => setRuns((r) => r + 1)}>
            <Play className="size-3.5" />
          </Button>
          <Button
            size="icon-xs"
            variant="ghost"
            aria-label={copied ? "Copied" : "Copy code"}
            title={copied ? "Copied" : "Copy code"}
            onClick={() => {
              void navigator.clipboard?.writeText(code)
              setCopied(true)
              window.setTimeout(() => setCopied(false), 1400)
            }}
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          </Button>
        </div>
      </div>
      {tab === "preview" ? (
        <div className="flex h-44 flex-col items-center justify-center gap-3 bg-background/60 p-6">
          <span className="rounded-[var(--ui-radius-pill)] bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground shadow-[var(--shadow-sm)]">
            n_h Parametric Token Ready
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">Sandbox run #{runs} exited with code 0 (42ms)</span>
        </div>
      ) : (
        <pre className="overflow-x-auto bg-background/80 p-4 font-mono text-xs leading-relaxed text-foreground">
          <code>{code}</code>
        </pre>
      )}
    </div>
  )
}

// 2. Commit, Environment Variables, Package Info & Schema Display
export function AiDevMetadataDemo() {
  const [revealed, setRevealed] = useState(false)
  const envVars = [
    { key: "CLOUDFLARE_R2_BUCKET", val: "navinhill-media", secret: false },
    { key: "THEME_ENGINE_MODE", val: "oklch-parametric", secret: false },
    { key: "REGISTRY_SIGNING_KEY", val: "nh_live_98a2f7c1e4", secret: true },
  ]
  const schemaFields = [
    { name: "theme.colors.light.accent", type: "Tone { hue, lightness, chroma }", required: true },
    { name: "theme.shell.selectChevrons", type: "boolean · default false", required: false },
    { name: "theme.radius.pill", type: "number · 999", required: true },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Commit + Package Info */}
      <div className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <Badge variant="outline" className="w-fit">Commit · PackageInfo · FileTree</Badge>
        <div className="rounded-[var(--ui-radius-control)] border border-border bg-background p-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-medium"><GitCommit className="size-3.5 text-primary" /> feat(studio): unify chart engines &amp; AI suite</span>
            <span className="font-mono text-[10px] text-muted-foreground">a94f21c</span>
          </div>
          <div className="mt-2 flex items-center gap-3 font-mono text-[10px] text-muted-foreground">
            <span className="text-primary">+1,420</span>
            <span className="text-destructive">-84</span>
            <span>14 files changed</span>
          </div>
        </div>
        <div className="flex items-center justify-between rounded-[var(--ui-radius-control)] border border-border bg-background p-3 text-xs">
          <div className="flex items-center gap-2">
            <Package className="size-4 text-primary" />
            <div>
              <div className="font-mono font-semibold">@navin_hill/ui-studio-theme</div>
              <div className="text-muted-foreground text-[10px]">MIT · ESM + Standalone CSS · 0 runtime deps</div>
            </div>
          </div>
          <Badge variant="secondary" className="font-mono text-[10px]">v0.2.0</Badge>
        </div>
        <div className="rounded-[var(--ui-radius-control)] border border-border bg-background p-2.5 font-mono text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1.5 text-foreground"><Folder className="size-3 text-primary" /> src/showcase/ai/</div>
          <div className="pl-4">├── ai-conversation.tsx</div>
          <div className="pl-4">├── ai-agents-reasoning.tsx</div>
          <div className="pl-4">└── ai-developer-sandbox.tsx</div>
        </div>
      </div>

      {/* Environment Variables + Schema Display */}
      <div className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <Badge variant="outline">EnvironmentVariables · SchemaDisplay</Badge>
          <Button
            size="icon-xs"
            variant="ghost"
            aria-label={revealed ? "Mask secrets" : "Reveal secrets"}
            title={revealed ? "Mask" : "Reveal"}
            onClick={() => setRevealed((v) => !v)}
          >
            {revealed ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          </Button>
        </div>
        <div className="space-y-1.5">
          {envVars.map((e) => (
            <div key={e.key} className="flex items-center justify-between rounded-[var(--ui-radius-control)] border border-border bg-background px-2.5 py-1.5 font-mono text-[11px]">
              <span className="font-semibold">{e.key}</span>
              <span className="text-muted-foreground">{e.secret && !revealed ? "••••••••••••" : e.val}</span>
            </div>
          ))}
        </div>
        <div className="space-y-1.5 border-t border-border/60 pt-2">
          <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">Schema Contract</div>
          {schemaFields.map((f) => (
            <div key={f.name} className="flex flex-wrap items-center justify-between gap-1 text-xs">
              <code className="font-mono text-[11px] text-primary">{f.name}</code>
              <span className="text-muted-foreground text-[11px]">{f.type}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// 3. Stack Trace, Terminal Output & Test Results
export function AiDiagnosticsTestsDemo() {
  const tests = [
    { name: "theme presets validate ranges · 100 of 100", pass: true, ms: 14 },
    { name: "selector chevrons hidden by default", pass: true, ms: 9 },
    { name: "navinhill R2 SVG loads with CORS", pass: true, ms: 38 },
    { name: "legacy unmigrated draft pill fallback", pass: false, ms: 21 },
  ]
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <TerminalIcon className="size-3.5 text-primary" /> Terminal &amp; StackTrace
          </span>
          <Badge variant="outline" className="font-mono text-[10px]">pnpm typecheck</Badge>
        </div>
        <pre className="overflow-x-auto rounded-[var(--ui-radius-control)] border border-border bg-background p-3 font-mono text-[11px] leading-relaxed">
{`$ pnpm --filter @navin_hill/studio typecheck
✓ build-catalog: 70 components · 70 charts
✗ TypeError: Cannot read properties of undefined (reading 'radius')
    at hydrateTheme (src/workbench/storage.ts:74:19)
    at loadWorkspace (src/workbench/storage.ts:144:12)`}
        </pre>
      </div>

      <div className="flex flex-col gap-3 rounded-[var(--ui-radius-panel)] border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <Badge variant="outline">TestResults · Canvas</Badge>
          <span className="font-mono text-[11px] text-muted-foreground">3 passed · 1 failed</span>
        </div>
        <div className="space-y-1.5">
          {tests.map((t) => (
            <div key={t.name} className="flex items-center justify-between gap-2 rounded-[var(--ui-radius-control)] border border-border bg-background px-3 py-2 text-xs">
              <span className="flex items-center gap-2 truncate">
                {t.pass ? <CheckCircle2 className="size-3.5 shrink-0 text-primary" /> : <XCircle className="size-3.5 shrink-0 text-destructive" />}
                <span className="truncate">{t.name}</span>
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">{t.ms}ms</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
