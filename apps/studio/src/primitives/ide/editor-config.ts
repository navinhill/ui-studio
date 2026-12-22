import { css } from "@codemirror/lang-css"
import { html } from "@codemirror/lang-html"
import { javascript } from "@codemirror/lang-javascript"
import { json } from "@codemirror/lang-json"
import { markdown } from "@codemirror/lang-markdown"
import { python } from "@codemirror/lang-python"
import type { Extension } from "@codemirror/state"
import { EditorView } from "@codemirror/view"

/**
 * Resolves a CodeMirror 6 language extension from file path extension.
 * Unknown extensions safely fall back to plain text.
 */
export function languageFor(path: string): Extension {
  const dot = path.lastIndexOf(".")
  const ext = dot >= 0 ? path.slice(dot).toLowerCase() : ""

  switch (ext) {
    case ".ts":
      return javascript({ typescript: true })
    case ".tsx":
      return javascript({ typescript: true, jsx: true })
    case ".js":
    case ".mjs":
    case ".cjs":
      return javascript()
    case ".jsx":
      return javascript({ jsx: true })
    case ".json":
    case ".jsonc":
      return json()
    case ".md":
    case ".mdx":
      return markdown()
    case ".css":
    case ".scss":
      return css()
    case ".html":
    case ".htm":
      return html()
    case ".py":
      return python()
    default:
      return []
  }
}

/**
 * Token-driven CodeMirror 6 theme wired directly to ui-studio semantic CSS variables
 * so light/dark and customizer presets update the editor live.
 */
export function studioEditorTheme(): Extension {
  return EditorView.theme({
    "&": {
      backgroundColor: "transparent",
      color: "var(--foreground)",
      height: "100%",
      fontSize: "12.5px",
    },
    ".cm-scroller": {
      fontFamily: "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)",
      lineHeight: "1.6",
    },
    ".cm-content": {
      caretColor: "var(--primary)",
      padding: "10px 0",
    },
    ".cm-cursor, .cm-dropCursor": {
      borderLeftColor: "var(--primary)",
    },
    ".cm-activeLine": {
      backgroundColor: "color-mix(in oklab, var(--muted) 55%, transparent)",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "color-mix(in oklab, var(--muted) 65%, transparent)",
      color: "var(--foreground)",
    },
    ".cm-gutters": {
      backgroundColor: "transparent",
      color: "var(--muted-foreground)",
      borderRight: "1px solid var(--border)",
      paddingRight: "6px",
    },
    ".cm-selectionBackground, ::selection": {
      backgroundColor: "color-mix(in oklab, var(--primary) 24%, transparent)",
    },
    "&.cm-focused": {
      outline: "none",
    },
  })
}
