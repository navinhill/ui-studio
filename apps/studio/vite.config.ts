import { resolve } from "node:path"
import { sentryVitePlugin } from "@sentry/vite-plugin"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

import { studioBridgePlugin } from "./scripts/studio-bridge-plugin.mjs"

const repoRoot = resolve(import.meta.dirname, "../..")
const vendor = resolve(import.meta.dirname, "../../vendor/shadcn")
const registry = resolve(vendor, "registry")
const evilcharts = resolve(import.meta.dirname, "../../vendor/evilcharts")
const sentryRelease = process.env.SENTRY_RELEASE || "ui-studio@0.1.0"

export default defineConfig({
  envDir: repoRoot,
  define: {
    __UI_STUDIO_RELEASE__: JSON.stringify(sentryRelease),
  },
  build: {
    sourcemap: "hidden",
  },
  plugins: [
    react(),
    tailwindcss(),
    studioBridgePlugin(import.meta.dirname),
    ...(process.env.SENTRY_AUTH_TOKEN
      ? [
          sentryVitePlugin({
            org: process.env.SENTRY_ORG || "yrka-io",
            project: process.env.SENTRY_PROJECT || "ui-studio",
            authToken: process.env.SENTRY_AUTH_TOKEN,
            release: { name: sentryRelease },
            sourcemaps: {
              filesToDeleteAfterUpload: ["./dist/**/*.map"],
            },
          }),
        ]
      : []),
  ],
  server: {
    port: 4330,
    strictPort: true,
    host: "127.0.0.1",
    headers: { "Document-Policy": "js-profiling" },
  },
  resolve: {
    // One React for the app and the vendored library.
    dedupe: ["react", "react-dom"],
    alias: [
      // Studio-side client-safe replacements for vendored files the showcase mounts in the browser.
      { find: /^next\/image$/, replacement: resolve(import.meta.dirname, "src/vendor/next-image.tsx") },
      { find: /^next\/link$/, replacement: resolve(import.meta.dirname, "src/vendor/next-link.tsx") },
      { find: /^@\/hooks\/use-media-query$/, replacement: resolve(import.meta.dirname, "src/vendor/use-media-query.ts") },
      { find: /^@\/hooks\/use-mobile$/, replacement: resolve(import.meta.dirname, "src/vendor/use-mobile.ts") },
      { find: /^@\/(?:styles\/[^/]+\/ui|components\/ui|registry\/bases\/base\/ui)\/calendar$/, replacement: resolve(import.meta.dirname, "src/vendor/calendar.tsx") },
      { find: /^@\/(?:styles\/[^/]+\/ui|components\/ui|registry\/bases\/base\/ui)\/date-picker$/, replacement: resolve(import.meta.dirname, "src/vendor/date-picker.tsx") },
      { find: /^@\/(?:styles\/[^/]+\/ui|components\/ui|registry\/bases\/base\/ui)\/input-otp$/, replacement: resolve(import.meta.dirname, "src/vendor/input-otp.tsx") },
      { find: /^@\/(?:styles\/[^/]+\/ui|components\/ui|registry\/bases\/base\/ui)\/select$/, replacement: resolve(import.meta.dirname, "src/vendor/select.tsx") },
      { find: /^@vendor-shadcn\/examples\/base\/sidebar-rsc\.tsx/, replacement: resolve(import.meta.dirname, "src/vendor/sidebar-rsc.tsx") },
      { find: /^@vendor-shadcn\/registry\/new-york-v4\/charts\/chart-radar-label-custom\.tsx/, replacement: resolve(import.meta.dirname, "src/vendor/chart-radar-label-custom.tsx") },
      { find: "@vendor-shadcn/", replacement: vendor + "/" },
      // Compiled per-style components do not exist in the authored source.
      // Every style of the base resolves to the same authored files.
      { find: /^@\/styles\/[^/]+\/ui/, replacement: resolve(registry, "bases/base/ui") },
      { find: /^@\/registry\/bases\/base/, replacement: resolve(registry, "bases/base") },
      { find: /^@\/registry\/new-york-v4/, replacement: resolve(registry, "new-york-v4") },
      { find: /^@\/registry\/styles/, replacement: resolve(registry, "styles") },
      { find: /^@\/registry\/fonts$/, replacement: resolve(registry, "fonts.ts") },
      // Verbatim EvilCharts primitives (Recharts + ECharts); matched before generic @/registry/.
      { find: /^@\/registry\/ui\/((?:recharts|echarts)-.+)$/, replacement: resolve(evilcharts, "registry/ui/$1") },
      { find: /^@\/registry\/charts\/((?:recharts|echarts)-.+)$/, replacement: resolve(evilcharts, "registry/charts/$1") },
      { find: "@vendor-evilcharts/", replacement: evilcharts + "/" },
      { find: /^@\/registry\//, replacement: registry + "/" },
      // The one docs-app helper the copied components import.
      {
        find: /^@\/app\/\((create|\(app\)\/create)\)\/components\/icon-placeholder$/,
        replacement: resolve(import.meta.dirname, "src/vendor/icon-placeholder.tsx")
      },
      { find: /^@\/components\/ui\//, replacement: resolve(registry, "bases/base/ui") + "/" },
      { find: /^@\/lib\/utils$/, replacement: resolve(import.meta.dirname, "src/vendor/utils.ts") },
      { find: /^@\//, replacement: resolve(import.meta.dirname, "src") + "/" }
    ]
  },
  // Bundle the main packages up front so the server does not reload while in use.
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "react/jsx-runtime",
      "@base-ui/react",
      "radix-ui",
      "class-variance-authority",
      "cn",
      "cmdk",
      "embla-carousel-react",
      "embla-carousel-autoplay",
      "input-otp",
      "react-day-picker",
      "react-resizable-panels",
      "recharts",
      "echarts",
      "echarts/core",
      "echarts/charts",
      "echarts/components",
      "echarts/renderers",
      "@tanstack/charts",
      "@tanstack/react-charts",
      "@tanstack/react-table",
      "react-hook-form",
      "@hookform/resolvers/zod",
      "sonner",
      "vaul",
      "lucide-react",
      "@sentry/react",
      "posthog-js",
      "@phosphor-icons/react/dist/csr/*",
      "@tabler/icons-react/icons/*",
      "iconoir-react/regular",
      "@paper-design/shaders-react",
      "motion",
      "zod",
      "date-fns",
      "react-textarea-autosize",
      "@xyflow/react",
      "d3-force",
      "d3-selection",
      "d3-zoom",
      "d3-drag",
      "codemirror",
      "@codemirror/state",
      "@codemirror/view",
      "@xterm/xterm",
      "@xterm/addon-fit"
    ]
  }
})
