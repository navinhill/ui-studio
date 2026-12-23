import { z } from "zod"

import type { BentoTilePlacement, Breakpoint } from "./schema.ts"
import type { BlockDefinition } from "./blocks.ts"

const esc = (value: unknown) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")

const span = (lg: number, lgRows: number, md = Math.min(6, lg), sm = 1): Record<Breakpoint, BentoTilePlacement> => ({
  sm: { colSpan: sm, rowSpan: 1 },
  md: { colSpan: md, rowSpan: lgRows },
  lg: { colSpan: lg, rowSpan: lgRows },
})

const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback)
const num = (v: unknown, fallback = 0) => (typeof v === "number" && Number.isFinite(v) ? v : fallback)
const bool = (v: unknown, fallback = false) => (typeof v === "boolean" ? v : fallback)

export interface NavSlotItem {
  id: string
  label: string
  icon?: string
}

const navSlotItemSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  icon: z.string().optional(),
})

/**
 * First-class editable Base UI primitives and docked screen chrome definitions.
 * Designed for direct bottom-up composition on horizontal rows, vertical stacks,
 * cards, overlays, and bento tiles without wrapping every control in a tile card.
 */
export const PRIMITIVE_BLOCK_DEFINITIONS: BlockDefinition<Record<string, unknown>>[] = [
  // -------------------------------------------------------------------------
  // Docked Navigation & Chrome
  // -------------------------------------------------------------------------
  {
    type: "top-bar",
    kind: "widget",
    role: "chrome",
    category: "navigation",
    title: "Top App Bar",
    description: "Docked header bar with title and leading or trailing icon actions.",
    defaultBentoSpan: span(12, 1, 6),
    defaultProps: {
      title: "Home",
      leadingIcon: "menu",
      trailingIcon: "bell",
      size: "md",
      bordered: true,
    },
    propSchema: z.object({
      title: z.string(),
      leadingIcon: z.string(),
      trailingIcon: z.string(),
      size: z.enum(["sm", "md", "lg"]),
      bordered: z.boolean(),
    }),
    inspector: [
      { key: "title", label: "Title", control: "text" },
      { key: "leadingIcon", label: "Leading Icon", control: "icon" },
      { key: "trailingIcon", label: "Trailing Icon", control: "icon" },
      {
        key: "size",
        label: "Height",
        control: "select",
        options: [
          { value: "sm", label: "Compact" },
          { value: "md", label: "Standard" },
          { value: "lg", label: "Large" },
        ],
      },
      { key: "bordered", label: "Bottom Divider", control: "boolean" },
    ],
    triggerSlots: [
      { slot: "leading", label: "Leading Icon" },
      { slot: "trailing", label: "Trailing Icon" },
    ],
    registryDeps: ["ui-button"],
    npmDeps: ["lucide-react"],
    emitJsx: (p) => ({
      imports: [{ from: "@/components/ui/button", names: ["Button"] }],
      jsx: `<header className="flex items-center justify-between gap-3 border-b bg-background/95 px-4 py-3">
  <div className="flex items-center gap-2">
    <Button size="icon" variant="ghost" aria-label="Menu" />
    <h1 className="font-heading text-base font-semibold">${esc(p.title)}</h1>
  </div>
  <Button size="icon" variant="ghost" aria-label="Action" />
</header>`,
    }),
    emitHtml: (p) => `<header class="us-topbar"><strong>${esc(p.title)}</strong></header>`,
  },
  {
    type: "nav-rail",
    kind: "widget",
    role: "chrome",
    category: "navigation",
    title: "Navigation Rail",
    description: "Docked side navigation rail with selectable destinations and rail states.",
    defaultBentoSpan: span(3, 3, 2),
    defaultProps: {
      items: [
        { id: "home", label: "Home", icon: "home" },
        { id: "search", label: "Search", icon: "search" },
        { id: "saved", label: "Saved", icon: "heart" },
        { id: "settings", label: "Settings", icon: "settings" },
      ] satisfies NavSlotItem[],
      selectedIndex: 0,
      railState: "collapsed",
      showHeaderToggle: true,
    },
    propSchema: z.object({
      items: z.array(navSlotItemSchema).min(1),
      selectedIndex: z.number().int().min(0),
      railState: z.enum(["collapsed", "expanded", "modal"]),
      showHeaderToggle: z.boolean(),
    }),
    inspector: [
      {
        key: "railState",
        label: "Rail State",
        control: "select",
        options: [
          { value: "collapsed", label: "Compact Rail" },
          { value: "expanded", label: "Expanded Sidebar" },
          { value: "modal", label: "Modal Overlay" },
        ],
      },
      { key: "showHeaderToggle", label: "Menu Toggle", control: "boolean" },
    ],
    registryDeps: ["ui-button"],
    npmDeps: ["lucide-react"],
    emitJsx: (p) => {
      const items = Array.isArray(p.items) ? (p.items as NavSlotItem[]) : []
      const expanded = p.railState === "expanded"
      const rows = items
        .map(
          (item, idx) =>
            `  <button key="${esc(item.id)}" type="button" className="${idx === num(p.selectedIndex, 0) ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground hover:bg-muted"} flex ${expanded ? "w-full items-center gap-2.5 px-3 py-2" : "flex-col items-center gap-1 px-2 py-2"} rounded-md text-xs">${esc(item.label)}</button>`,
        )
        .join("\n")
      return {
        imports: [],
        jsx: `<aside className="flex ${expanded ? "w-52" : "w-16"} shrink-0 flex-col gap-1 border-r bg-sidebar p-2">\n${rows}\n</aside>`,
      }
    },
    emitHtml: (p) => {
      const items = Array.isArray(p.items) ? (p.items as NavSlotItem[]) : []
      return `<aside class="us-nav"><nav>${items.map((it) => `<a class="us-nav-link" href="#${esc(it.id)}">${esc(it.label)}</a>`).join("")}</nav></aside>`
    },
  },
  {
    type: "bottom-nav",
    kind: "widget",
    role: "chrome",
    category: "navigation",
    title: "Navigation Bar",
    description: "Docked bottom navigation bar for compact and mobile screens.",
    defaultBentoSpan: span(12, 1, 6),
    defaultProps: {
      items: [
        { id: "home", label: "Home", icon: "home" },
        { id: "explore", label: "Explore", icon: "compass" },
        { id: "saved", label: "Saved", icon: "heart" },
        { id: "profile", label: "Profile", icon: "user" },
      ] satisfies NavSlotItem[],
      selectedIndex: 0,
    },
    propSchema: z.object({
      items: z.array(navSlotItemSchema).min(2),
      selectedIndex: z.number().int().min(0),
    }),
    inspector: [],
    registryDeps: [],
    npmDeps: ["lucide-react"],
    emitJsx: (p) => {
      const items = Array.isArray(p.items) ? (p.items as NavSlotItem[]) : []
      const cols = items
        .map(
          (item, idx) =>
            `  <button key="${esc(item.id)}" type="button" className="${idx === num(p.selectedIndex, 0) ? "text-primary font-medium" : "text-muted-foreground"} flex flex-1 flex-col items-center gap-1 py-2 text-xs">${esc(item.label)}</button>`,
        )
        .join("\n")
      return {
        imports: [],
        jsx: `<nav className="flex items-center justify-around border-t bg-background px-2 py-1">\n${cols}\n</nav>`,
      }
    },
    emitHtml: (p) => {
      const items = Array.isArray(p.items) ? (p.items as NavSlotItem[]) : []
      return `<nav class="us-bottom-nav">${items.map((it) => `<span>${esc(it.label)}</span>`).join("")}</nav>`
    },
  },
  {
    type: "floating-toolbar",
    kind: "widget",
    role: "chrome",
    category: "navigation",
    title: "Floating Toolbar",
    description: "Pill action bar floating above the bottom edge of a screen.",
    defaultBentoSpan: span(6, 1, 4),
    defaultProps: {
      items: [
        { id: "add", label: "Add", icon: "plus" },
        { id: "edit", label: "Edit", icon: "pencil" },
        { id: "share", label: "Share", icon: "share-2" },
      ] satisfies NavSlotItem[],
      variant: "standard",
    },
    propSchema: z.object({
      items: z.array(navSlotItemSchema).min(1),
      variant: z.enum(["standard", "vibrant"]),
    }),
    inspector: [
      {
        key: "variant",
        label: "Style",
        control: "select",
        options: [
          { value: "standard", label: "Surface Pill" },
          { value: "vibrant", label: "Primary Pill" },
        ],
      },
    ],
    registryDeps: ["ui-button"],
    npmDeps: ["lucide-react"],
    emitJsx: (p) => {
      const items = Array.isArray(p.items) ? (p.items as NavSlotItem[]) : []
      const btns = items
        .map((it) => `  <Button key="${esc(it.id)}" size="sm" variant="ghost">${esc(it.label)}</Button>`)
        .join("\n")
      return {
        imports: [{ from: "@/components/ui/button", names: ["Button"] }],
        jsx: `<div className="mx-auto inline-flex items-center gap-1 rounded-full border bg-card px-2 py-1.5 shadow-lg">\n${btns}\n</div>`,
      }
    },
    emitHtml: (p) => {
      const items = Array.isArray(p.items) ? (p.items as NavSlotItem[]) : []
      return `<div class="us-row-gap">${items.map((it) => `<button class="us-btn us-btn-outline">${esc(it.label)}</button>`).join("")}</div>`
    },
  },

  // -------------------------------------------------------------------------
  // Composable Primitives & Controls
  // -------------------------------------------------------------------------
  {
    type: "ui-button",
    kind: "widget",
    role: "element",
    category: "controls",
    title: "Button",
    description: "Interactive button that snaps cleanly into rows, cards, or toolbars.",
    defaultBentoSpan: span(3, 1, 2),
    defaultProps: {
      label: "Action",
      icon: "star",
      variant: "default",
      size: "default",
      fullWidth: false,
      pill: false,
    },
    propSchema: z.object({
      label: z.string(),
      icon: z.string(),
      variant: z.enum(["default", "secondary", "outline", "ghost", "destructive"]),
      size: z.enum(["xs", "sm", "default", "lg"]),
      fullWidth: z.boolean(),
      pill: z.boolean(),
    }),
    inspector: [
      { key: "label", label: "Label", control: "text" },
      { key: "icon", label: "Icon", control: "icon" },
      {
        key: "variant",
        label: "Variant",
        control: "select",
        options: [
          { value: "default", label: "Primary" },
          { value: "secondary", label: "Secondary" },
          { value: "outline", label: "Outline" },
          { value: "ghost", label: "Ghost" },
          { value: "destructive", label: "Destructive" },
        ],
      },
      {
        key: "size",
        label: "Size",
        control: "select",
        options: [
          { value: "xs", label: "Extra Small" },
          { value: "sm", label: "Small" },
          { value: "default", label: "Medium" },
          { value: "lg", label: "Large" },
        ],
      },
      { key: "fullWidth", label: "Fill Width", control: "boolean" },
      { key: "pill", label: "Pill Shape", control: "boolean" },
    ],
    triggerSlots: [{ slot: "click", label: "On Click" }],
    registryDeps: ["ui-button"],
    npmDeps: [],
    emitJsx: (p) => {
      const classes = [bool(p.fullWidth) ? "w-full" : "", bool(p.pill) ? "rounded-full" : ""].filter(Boolean).join(" ")
      return {
        imports: [{ from: "@/components/ui/button", names: ["Button"] }],
        jsx: `<Button variant="${esc(p.variant)}" size="${esc(p.size)}"${classes ? ` className="${classes}"` : ""}>${esc(p.label)}</Button>`,
      }
    },
    emitHtml: (p) => `<button class="us-btn${p.variant === "outline" || p.variant === "ghost" ? " us-btn-outline" : ""}">${esc(p.label)}</button>`,
  },
  {
    type: "ui-icon-button",
    kind: "widget",
    role: "element",
    category: "controls",
    title: "Icon Button",
    description: "Compact icon trigger for headers, cards, and inline rows.",
    defaultBentoSpan: span(2, 1, 2),
    defaultProps: {
      icon: "plus",
      ariaLabel: "Action",
      variant: "secondary",
      size: "default",
      pill: true,
    },
    propSchema: z.object({
      icon: z.string(),
      ariaLabel: z.string(),
      variant: z.enum(["default", "secondary", "outline", "ghost", "destructive"]),
      size: z.enum(["sm", "default", "lg"]),
      pill: z.boolean(),
    }),
    inspector: [
      { key: "icon", label: "Icon", control: "icon" },
      { key: "ariaLabel", label: "Accessible Label", control: "text" },
      {
        key: "variant",
        label: "Variant",
        control: "select",
        options: [
          { value: "default", label: "Primary" },
          { value: "secondary", label: "Secondary" },
          { value: "outline", label: "Outline" },
          { value: "ghost", label: "Ghost" },
          { value: "destructive", label: "Destructive" },
        ],
      },
      {
        key: "size",
        label: "Size",
        control: "select",
        options: [
          { value: "sm", label: "Small" },
          { value: "default", label: "Medium" },
          { value: "lg", label: "Large" },
        ],
      },
      { key: "pill", label: "Circular", control: "boolean" },
    ],
    triggerSlots: [{ slot: "click", label: "On Click" }],
    registryDeps: ["ui-button"],
    npmDeps: ["lucide-react"],
    emitJsx: (p) => ({
      imports: [{ from: "@/components/ui/button", names: ["Button"] }],
      jsx: `<Button size="icon" variant="${esc(p.variant)}" aria-label="${esc(p.ariaLabel)}"${bool(p.pill) ? ' className="rounded-full"' : ""} />`,
    }),
    emitHtml: (p) => `<button class="us-btn us-btn-outline" aria-label="${esc(p.ariaLabel)}">${esc(p.icon)}</button>`,
  },
  {
    type: "ui-badge",
    kind: "widget",
    role: "element",
    category: "controls",
    title: "Chip & Badge",
    description: "Status badge or filter chip with optional icon and toggle state.",
    defaultBentoSpan: span(2, 1, 2),
    defaultProps: {
      label: "Featured",
      icon: "sparkles",
      variant: "secondary",
      checked: false,
    },
    propSchema: z.object({
      label: z.string(),
      icon: z.string(),
      variant: z.enum(["default", "secondary", "outline", "destructive"]),
      checked: z.boolean(),
    }),
    inspector: [
      { key: "label", label: "Label", control: "text" },
      { key: "icon", label: "Icon", control: "icon" },
      {
        key: "variant",
        label: "Variant",
        control: "select",
        options: [
          { value: "default", label: "Primary" },
          { value: "secondary", label: "Secondary" },
          { value: "outline", label: "Outline" },
          { value: "destructive", label: "Destructive" },
        ],
      },
      { key: "checked", label: "Selected State", control: "boolean" },
    ],
    triggerSlots: [{ slot: "click", label: "On Click" }],
    registryDeps: ["ui-badge"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [{ from: "@/components/ui/badge", names: ["Badge"] }],
      jsx: `<Badge variant="${esc(p.variant)}">${esc(p.label)}</Badge>`,
    }),
    emitHtml: (p) => `<span class="us-badge">${esc(p.label)}</span>`,
  },
  {
    type: "ui-text",
    kind: "widget",
    role: "element",
    category: "content",
    title: "Text & Heading",
    description: "Semantic typography block bound to display and body theme fonts.",
    defaultBentoSpan: span(6, 1, 6),
    defaultProps: {
      text: "Section Heading",
      role: "heading",
      align: "left",
      muted: false,
    },
    propSchema: z.object({
      text: z.string(),
      role: z.enum(["display", "heading", "title", "body", "caption"]),
      align: z.enum(["left", "center", "right"]),
      muted: z.boolean(),
    }),
    inspector: [
      { key: "text", label: "Content", control: "textarea" },
      {
        key: "role",
        label: "Type Role",
        control: "select",
        options: [
          { value: "display", label: "Display" },
          { value: "heading", label: "Heading" },
          { value: "title", label: "Title" },
          { value: "body", label: "Body" },
          { value: "caption", label: "Caption" },
        ],
      },
      {
        key: "align",
        label: "Alignment",
        control: "select",
        options: [
          { value: "left", label: "Left" },
          { value: "center", label: "Center" },
          { value: "right", label: "Right" },
        ],
      },
      { key: "muted", label: "Muted Tone", control: "boolean" },
    ],
    registryDeps: [],
    npmDeps: [],
    emitJsx: (p) => {
      const role = str(p.role, "heading")
      const cls =
        role === "display"
          ? "font-heading text-3xl font-semibold tracking-tight"
          : role === "heading"
            ? "font-heading text-xl font-semibold tracking-tight"
            : role === "title"
              ? "text-base font-semibold"
              : role === "caption"
                ? "text-xs"
                : "text-sm leading-relaxed"
      const alignCls = p.align === "center" ? "text-center" : p.align === "right" ? "text-right" : ""
      const toneCls = bool(p.muted) ? "text-muted-foreground" : ""
      const tag = role === "display" ? "h1" : role === "heading" ? "h2" : role === "title" ? "h3" : "p"
      return {
        imports: [],
        jsx: `<${tag} className="${[cls, alignCls, toneCls].filter(Boolean).join(" ")}">${esc(p.text)}</${tag}>`,
      }
    },
    emitHtml: (p) => `<p class="${bool(p.muted) ? "us-muted " : ""}us-heading">${esc(p.text)}</p>`,
  },
  {
    type: "ui-list-item",
    kind: "widget",
    role: "element",
    category: "content",
    title: "List Item",
    description: "Structured row with leading icon, title, supporting text, and trailing chevron or switch.",
    defaultBentoSpan: span(6, 1, 6),
    defaultProps: {
      title: "Inbox",
      supporting: "Supporting text",
      leadingIcon: "inbox",
      trailingIcon: "chevron-right",
      showSwitch: false,
      checked: false,
      surface: "subtle",
    },
    propSchema: z.object({
      title: z.string(),
      supporting: z.string(),
      leadingIcon: z.string(),
      trailingIcon: z.string(),
      showSwitch: z.boolean(),
      checked: z.boolean(),
      surface: z.enum(["subtle", "card", "transparent"]),
    }),
    inspector: [
      { key: "title", label: "Title", control: "text" },
      { key: "supporting", label: "Supporting Text", control: "text" },
      { key: "leadingIcon", label: "Leading Icon", control: "icon" },
      { key: "trailingIcon", label: "Trailing Icon", control: "icon" },
      { key: "showSwitch", label: "Trailing Switch", control: "boolean" },
      { key: "checked", label: "Switch On", control: "boolean" },
      {
        key: "surface",
        label: "Row Surface",
        control: "select",
        options: [
          { value: "subtle", label: "Tinted Row" },
          { value: "card", label: "Bordered Card" },
          { value: "transparent", label: "Plain" },
        ],
      },
    ],
    triggerSlots: [{ slot: "click", label: "On Tap" }],
    registryDeps: ["ui-switch"],
    npmDeps: ["lucide-react"],
    emitJsx: (p) => ({
      imports: [],
      jsx: `<div className="flex w-full items-center justify-between gap-3 rounded-lg border bg-card/80 px-3.5 py-2.5">
  <div className="min-w-0">
    <div className="truncate text-sm font-medium">${esc(p.title)}</div>${str(p.supporting) ? `\n    <div className="truncate text-xs text-muted-foreground">${esc(p.supporting)}</div>` : ""}
  </div>
</div>`,
    }),
    emitHtml: (p) => `<div class="us-card us-row-between"><div><strong>${esc(p.title)}</strong><p class="us-muted us-xs">${esc(p.supporting)}</p></div></div>`,
  },
  {
    type: "ui-input",
    kind: "widget",
    role: "element",
    category: "inputs",
    title: "Text Field",
    description: "Labeled text input with placeholder and optional helper message.",
    defaultBentoSpan: span(4, 1, 3),
    defaultProps: {
      label: "Email",
      placeholder: "name@studio.com",
      helper: "",
      inputType: "text",
    },
    propSchema: z.object({
      label: z.string(),
      placeholder: z.string(),
      helper: z.string(),
      inputType: z.enum(["text", "email", "password", "search", "number"]),
    }),
    inspector: [
      { key: "label", label: "Label", control: "text" },
      { key: "placeholder", label: "Placeholder", control: "text" },
      { key: "helper", label: "Helper Text", control: "text" },
      {
        key: "inputType",
        label: "Input Type",
        control: "select",
        options: [
          { value: "text", label: "Text" },
          { value: "email", label: "Email" },
          { value: "password", label: "Password" },
          { value: "search", label: "Search" },
          { value: "number", label: "Number" },
        ],
      },
    ],
    registryDeps: ["ui-input", "ui-label"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/input", names: ["Input"] },
        { from: "@/components/ui/label", names: ["Label"] },
      ],
      jsx: `<div className="flex w-full flex-col gap-1.5">
  <Label>${esc(p.label)}</Label>
  <Input type="${esc(p.inputType)}" placeholder="${esc(p.placeholder)}" />${str(p.helper) ? `\n  <p className="text-xs text-muted-foreground">${esc(p.helper)}</p>` : ""}
</div>`,
    }),
    emitHtml: (p) => `<label class="us-field"><span>${esc(p.label)}</span><input class="us-input" type="${esc(p.inputType)}" placeholder="${esc(p.placeholder)}" /></label>`,
  },
  {
    type: "ui-select",
    kind: "widget",
    role: "element",
    category: "inputs",
    title: "Dropdown",
    description: "Select dropdown with configurable option list.",
    defaultBentoSpan: span(4, 1, 3),
    defaultProps: {
      label: "Role",
      placeholder: "Choose an option",
      options: "Designer, Engineer, Product",
      selected: "Designer",
    },
    propSchema: z.object({
      label: z.string(),
      placeholder: z.string(),
      options: z.string(),
      selected: z.string(),
    }),
    inspector: [
      { key: "label", label: "Label", control: "text" },
      { key: "placeholder", label: "Placeholder", control: "text" },
      { key: "options", label: "Comma Options", control: "text" },
      { key: "selected", label: "Default Value", control: "text" },
    ],
    registryDeps: ["ui-select", "ui-label"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [{ from: "@/components/ui/label", names: ["Label"] }],
      jsx: `<div className="flex w-full flex-col gap-1.5">
  <Label>${esc(p.label)}</Label>
  <select defaultValue="${esc(p.selected)}" className="h-9 rounded-md border bg-background px-3 text-sm">
    ${str(p.options, "Option A")
      .split(",")
      .map((opt) => `<option value="${esc(opt.trim())}">${esc(opt.trim())}</option>`)
      .join("\n    ")}
  </select>
</div>`,
    }),
    emitHtml: (p) => `<label class="us-field"><span>${esc(p.label)}</span><select class="us-input">${str(p.options, "Option A").split(",").map((o) => `<option>${esc(o.trim())}</option>`).join("")}</select></label>`,
  },
  {
    type: "ui-switch",
    kind: "widget",
    role: "element",
    category: "inputs",
    title: "Switch",
    description: "Boolean toggle control with label and optional description.",
    defaultBentoSpan: span(4, 1, 3),
    defaultProps: {
      label: "Enable notifications",
      description: "",
      checked: true,
    },
    propSchema: z.object({
      label: z.string(),
      description: z.string(),
      checked: z.boolean(),
    }),
    inspector: [
      { key: "label", label: "Label", control: "text" },
      { key: "description", label: "Description", control: "text" },
      { key: "checked", label: "Checked", control: "boolean" },
    ],
    triggerSlots: [{ slot: "click", label: "On Toggle" }],
    registryDeps: ["ui-switch", "ui-label"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/switch", names: ["Switch"] },
        { from: "@/components/ui/label", names: ["Label"] },
      ],
      jsx: `<div className="flex items-center justify-between gap-3">
  <Label>${esc(p.label)}</Label>
  <Switch defaultChecked={${bool(p.checked)}} />
</div>`,
    }),
    emitHtml: (p) => `<label class="us-row-between"><span>${esc(p.label)}</span><input type="checkbox"${bool(p.checked) ? " checked" : ""} /></label>`,
  },
  {
    type: "ui-checkbox",
    kind: "widget",
    role: "element",
    category: "inputs",
    title: "Checkbox",
    description: "Labeled checkbox control for multi-select forms and task lists.",
    defaultBentoSpan: span(4, 1, 3),
    defaultProps: {
      label: "Accept terms and conditions",
      checked: false,
    },
    propSchema: z.object({
      label: z.string(),
      checked: z.boolean(),
    }),
    inspector: [
      { key: "label", label: "Label", control: "text" },
      { key: "checked", label: "Checked", control: "boolean" },
    ],
    triggerSlots: [{ slot: "click", label: "On Toggle" }],
    registryDeps: ["ui-checkbox", "ui-label"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [
        { from: "@/components/ui/checkbox", names: ["Checkbox"] },
        { from: "@/components/ui/label", names: ["Label"] },
      ],
      jsx: `<label className="flex items-center gap-2 text-sm">
  <Checkbox defaultChecked={${bool(p.checked)}} />
  <Label>${esc(p.label)}</Label>
</label>`,
    }),
    emitHtml: (p) => `<label class="us-row-gap"><input type="checkbox"${bool(p.checked) ? " checked" : ""} /><span>${esc(p.label)}</span></label>`,
  },
  {
    type: "ui-slider",
    kind: "widget",
    role: "element",
    category: "inputs",
    title: "Slider",
    description: "Continuous numeric slider with live readout.",
    defaultBentoSpan: span(4, 1, 3),
    defaultProps: {
      label: "Volume",
      value: 64,
      min: 0,
      max: 100,
    },
    propSchema: z.object({
      label: z.string(),
      value: z.number(),
      min: z.number(),
      max: z.number(),
    }),
    inspector: [
      { key: "label", label: "Label", control: "text" },
      { key: "value", label: "Value", control: "number", min: 0, max: 100, step: 1 },
      { key: "min", label: "Min", control: "number", min: 0, max: 100, step: 1 },
      { key: "max", label: "Max", control: "number", min: 1, max: 1000, step: 1 },
    ],
    registryDeps: ["ui-slider"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [{ from: "@/components/ui/slider", names: ["Slider"] }],
      jsx: `<div className="flex w-full flex-col gap-2">
  <div className="flex justify-between text-xs"><span>${esc(p.label)}</span><span className="text-muted-foreground">${num(p.value, 64)}</span></div>
  <Slider defaultValue={[${num(p.value, 64)}]} min={${num(p.min, 0)}} max={${num(p.max, 100)}} />
</div>`,
    }),
    emitHtml: (p) => `<label class="us-field"><span>${esc(p.label)}</span><input type="range" value="${num(p.value, 64)}" min="${num(p.min, 0)}" max="${num(p.max, 100)}" /></label>`,
  },
  {
    type: "ui-tabs",
    kind: "widget",
    role: "element",
    category: "navigation",
    title: "Tabs",
    description: "Horizontal tab bar with per-tab triggers.",
    defaultBentoSpan: span(6, 1, 6),
    defaultProps: {
      items: [
        { id: "overview", label: "Overview", icon: "" },
        { id: "activity", label: "Activity", icon: "" },
        { id: "settings", label: "Settings", icon: "" },
      ] satisfies NavSlotItem[],
      selectedIndex: 0,
      variant: "pill",
    },
    propSchema: z.object({
      items: z.array(navSlotItemSchema).min(2),
      selectedIndex: z.number().int().min(0),
      variant: z.enum(["pill", "line"]),
    }),
    inspector: [
      {
        key: "variant",
        label: "Tab Style",
        control: "select",
        options: [
          { value: "pill", label: "Segmented Pill" },
          { value: "line", label: "Underline" },
        ],
      },
    ],
    registryDeps: ["ui-tabs"],
    npmDeps: [],
    emitJsx: (p) => {
      const items = Array.isArray(p.items) ? (p.items as NavSlotItem[]) : []
      const btns = items
        .map(
          (it, i) =>
            `  <button key="${esc(it.id)}" type="button" className="${i === num(p.selectedIndex, 0) ? "bg-background text-foreground shadow-xs" : "text-muted-foreground"} rounded-md px-3 py-1.5 text-xs font-medium">${esc(it.label)}</button>`,
        )
        .join("\n")
      return {
        imports: [],
        jsx: `<div className="inline-flex items-center gap-1 rounded-lg bg-muted p-1">\n${btns}\n</div>`,
      }
    },
    emitHtml: (p) => {
      const items = Array.isArray(p.items) ? (p.items as NavSlotItem[]) : []
      return `<div class="us-row-gap">${items.map((it) => `<span class="us-badge">${esc(it.label)}</span>`).join("")}</div>`
    },
  },
  {
    type: "ui-progress",
    kind: "widget",
    role: "element",
    category: "content",
    title: "Progress Bar",
    description: "Inline completion bar with optional label and percent readout.",
    defaultBentoSpan: span(6, 1, 6),
    defaultProps: {
      label: "Storage used",
      value: 68,
      showValue: true,
    },
    propSchema: z.object({
      label: z.string(),
      value: z.number().min(0).max(100),
      showValue: z.boolean(),
    }),
    inspector: [
      { key: "label", label: "Label", control: "text" },
      { key: "value", label: "Percent", control: "number", min: 0, max: 100, step: 2 },
      { key: "showValue", label: "Show Percent", control: "boolean" },
    ],
    registryDeps: ["ui-progress"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [{ from: "@/components/ui/progress", names: ["Progress"] }],
      jsx: `<div className="flex w-full flex-col gap-1.5">
  <div className="flex items-center justify-between text-xs"><span>${esc(p.label)}</span>${bool(p.showValue, true) ? `<span className="text-muted-foreground">${num(p.value, 68)}%</span>` : ""}</div>
  <Progress value={${num(p.value, 68)}} />
</div>`,
    }),
    emitHtml: (p) => `<div class="us-stack"><div class="us-row-between us-xs"><span>${esc(p.label)}</span><span>${num(p.value, 68)}%</span></div><div class="us-progress"><div class="us-progress-bar" style="width:${num(p.value, 68)}%"></div></div></div>`,
  },
  {
    type: "ui-divider",
    kind: "widget",
    role: "element",
    category: "content",
    title: "Divider",
    description: "Subtle horizontal rule with optional centered caption.",
    defaultBentoSpan: span(12, 1, 6),
    defaultProps: {
      label: "",
    },
    propSchema: z.object({
      label: z.string(),
    }),
    inspector: [{ key: "label", label: "Optional Label", control: "text" }],
    registryDeps: ["ui-separator"],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [{ from: "@/components/ui/separator", names: ["Separator"] }],
      jsx: str(p.label)
        ? `<div className="flex items-center gap-3"><Separator className="flex-1" /><span className="text-xs text-muted-foreground">${esc(p.label)}</span><Separator className="flex-1" /></div>`
        : `<Separator />`,
    }),
    emitHtml: () => `<hr style="border:none;border-top:1px solid var(--border);width:100%" />`,
  },
  {
    type: "ui-image",
    kind: "widget",
    role: "element",
    category: "content",
    title: "Image Media",
    description: "Responsive media frame with aspect ratio and URL support.",
    defaultBentoSpan: span(6, 2, 6),
    defaultProps: {
      src: "",
      alt: "Featured visual",
      height: 180,
      fit: "cover",
    },
    propSchema: z.object({
      src: z.string(),
      alt: z.string(),
      height: z.number().min(60).max(640),
      fit: z.enum(["cover", "contain"]),
    }),
    inspector: [
      { key: "src", label: "Image URL", control: "text" },
      { key: "alt", label: "Alt Text", control: "text" },
      { key: "height", label: "Height px", control: "number", min: 60, max: 640, step: 16 },
      {
        key: "fit",
        label: "Object Fit",
        control: "select",
        options: [
          { value: "cover", label: "Cover" },
          { value: "contain", label: "Contain" },
        ],
      },
    ],
    triggerSlots: [{ slot: "click", label: "On Click" }],
    registryDeps: [],
    npmDeps: [],
    emitJsx: (p) => ({
      imports: [],
      jsx: str(p.src)
        ? `<img src="${esc(p.src)}" alt="${esc(p.alt)}" className="w-full rounded-lg object-${esc(p.fit)}" style={{ height: ${num(p.height, 180)} }} />`
        : `<div className="flex w-full items-center justify-center rounded-lg border border-dashed bg-muted/40 text-xs text-muted-foreground" style={{ height: ${num(p.height, 180)} }}>${esc(p.alt)}</div>`,
    }),
    emitHtml: (p) =>
      str(p.src)
        ? `<img src="${esc(p.src)}" alt="${esc(p.alt)}" style="width:100%;height:${num(p.height, 180)}px;object-fit:${esc(p.fit)};border-radius:var(--ui-radius-panel)" />`
        : `<div class="us-note" style="height:${num(p.height, 180)}px;display:grid;place-items:center">${esc(p.alt)}</div>`,
  },
]
