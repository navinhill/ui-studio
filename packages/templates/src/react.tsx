"use client"

/**
 * @navin_hill/ui-studio-templates/react — runtime primitives shared by every template.
 * Templates consume content through <Slot> and <Media> and navigate through <TemplateLink>, so replacing copy,
 * media or navigation never requires editing section code.
 */
import * as React from "react"

import { assetUrl, getSlot, isMediaRef } from "./slots.ts"
import type { MediaRef, SlotValue, TemplateContent, TemplateManifest } from "./schema.ts"

export interface TemplateContextValue {
  content: TemplateContent
  manifest: TemplateManifest
  /** Base URL of the replaceable media store (manifest.assetBase unless overridden). */
  assetBase: string
  /** Optional navigation hook: called for internal links instead of letting the browser navigate. */
  onNavigate?: (href: string) => void
}

const TemplateContext = React.createContext<TemplateContextValue | null>(null)

export function TemplateProvider({
  content,
  manifest,
  assetBase,
  onNavigate,
  children,
}: {
  content: TemplateContent
  manifest: TemplateManifest
  assetBase?: string
  onNavigate?: (href: string) => void
  children?: React.ReactNode
}) {
  const value = React.useMemo<TemplateContextValue>(
    () => ({ content, manifest, assetBase: assetBase ?? manifest.assetBase, onNavigate }),
    [content, manifest, assetBase, onNavigate],
  )
  return <TemplateContext.Provider value={value}>{children}</TemplateContext.Provider>
}

export function useTemplate(): TemplateContextValue {
  const ctx = React.useContext(TemplateContext)
  if (!ctx) throw new Error("useTemplate must be used inside <TemplateProvider>")
  return ctx
}

const EXTERNAL_HREF = /^(?:https?:|mailto:|tel:|#)/i

export interface TemplateLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string
  children?: React.ReactNode
}

/** Internal links call `onNavigate` when provided (client-side page switching); external links open in a new tab. */
export function TemplateLink({ href, children, onClick, ...rest }: TemplateLinkProps) {
  const ctx = React.useContext(TemplateContext)
  const external = EXTERNAL_HREF.test(href)
  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (!external && ctx?.onNavigate) {
      event.preventDefault()
      ctx.onNavigate(href)
    }
  }
  const externalProps = external && !href.startsWith("#") ? { target: "_blank", rel: "noopener noreferrer" } : {}
  return (
    <a href={href} {...externalProps} {...rest} onClick={handleClick}>
      {children}
    </a>
  )
}

export interface SlotProps {
  /** Slot id in the template content, e.g. `home.hero.titleTop`. */
  id: string
  as?: keyof React.JSX.IntrinsicElements
  className?: string
  style?: React.CSSProperties
  /** Rendered when the slot is missing or not a string. */
  fallback?: string
}

/** Renders a text slot. Copy lives in the template content, never in section markup. */
export function Slot({ id, as = "span", className, style, fallback = "" }: SlotProps) {
  const ctx = React.useContext(TemplateContext)
  const value: SlotValue | undefined = ctx ? getSlot(ctx.content, id) : undefined
  const text = typeof value === "string" ? value : typeof value === "number" || typeof value === "boolean" ? String(value) : fallback
  const Tag = as as React.ElementType
  return (
    <Tag className={className} style={style}>
      {text}
    </Tag>
  )
}

export interface MediaProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> {
  /** Media slot id in the template content. */
  id?: string
  /** Direct media ref (overrides `id`). */
  media?: MediaRef
  alt?: string
  /** Override the context asset base. */
  assetBase?: string
  /** Decorative media is hidden from assistive tech. */
  decorative?: boolean
  /** Props forwarded to <video> when the slot holds a video. */
  videoProps?: Omit<React.VideoHTMLAttributes<HTMLVideoElement>, "src">
}

/** Renders an image or video slot resolved against the template asset base. */
export function Media({ id, media, alt, assetBase, decorative, className, style, videoProps, ...imgRest }: MediaProps) {
  const ctx = React.useContext(TemplateContext)
  const base = assetBase ?? ctx?.assetBase ?? ""
  const value = media ?? (ctx && id ? getSlot(ctx.content, id) : undefined)
  if (!isMediaRef(value)) return null
  const src = assetUrl(base, value.src)
  if (value.media === "video") {
    return (
      <video
        src={src}
        poster={value.poster ? assetUrl(base, value.poster) : undefined}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        aria-label={decorative ? undefined : (alt ?? value.alt)}
        className={className}
        style={style}
        {...videoProps}
      />
    )
  }
  return (
    <img
      src={src}
      alt={decorative ? "" : (alt ?? value.alt)}
      className={className}
      style={style}
      draggable={false}
      {...imgRest}
    />
  )
}