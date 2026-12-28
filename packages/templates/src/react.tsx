"use client"

/**
 * @navin_hill/ui-studio-templates/react — runtime primitives shared by every template.
 * Templates consume content through <Slot> and <Media> and navigate through <TemplateLink>, so replacing copy,
 * media or navigation never requires editing section code.
 */
import * as React from "react"

import { assetUrl, cloudflareImageUrl, getSlot, isMediaRef } from "./slots.ts"
import type { MediaRef, SlotValue, TemplateContent, TemplateManifest } from "./schema.ts"

export interface TemplateContextValue {
  content: TemplateContent
  manifest: TemplateManifest
  /** Base URL of the replaceable media store (manifest.assetBase unless overridden). */
  assetBase: string
  /** Optional navigation hook: called for internal links instead of letting the browser navigate. */
  onNavigate?: (href: string) => void
  /** Optional media load error callback for host observability (e.g. Sentry). */
  onMediaError?: (src: string, slotId?: string) => void
}

const TemplateContext = React.createContext<TemplateContextValue | null>(null)

export function TemplateProvider({
  content,
  manifest,
  assetBase,
  onNavigate,
  onMediaError,
  children,
}: {
  content: TemplateContent
  manifest: TemplateManifest
  assetBase?: string
  onNavigate?: (href: string) => void
  onMediaError?: (src: string, slotId?: string) => void
  children?: React.ReactNode
}) {
  const value = React.useMemo<TemplateContextValue>(
    () => ({ content, manifest, assetBase: assetBase ?? manifest.assetBase, onNavigate, onMediaError }),
    [content, manifest, assetBase, onNavigate, onMediaError],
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
  /** Mark above-the-fold hero media for eager loading and high fetch priority. */
  priority?: boolean
  /** Props forwarded to <video> when the slot holds a video. */
  videoProps?: Omit<React.VideoHTMLAttributes<HTMLVideoElement>, "src">
}

const RESPONSIVE_WIDTHS = [640, 1024, 1600] as const

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** Renders an image or video slot resolved against the template asset base. */
export function Media({
  id,
  media,
  alt,
  assetBase,
  decorative,
  priority = false,
  className,
  style,
  videoProps,
  onError,
  loading,
  decoding,
  fetchPriority,
  srcSet,
  sizes,
  width,
  height,
  ...imgRest
}: MediaProps) {
  const ctx = React.useContext(TemplateContext)
  const base = assetBase ?? ctx?.assetBase ?? ""
  const value = media ?? (ctx && id ? getSlot(ctx.content, id) : undefined)
  if (!isMediaRef(value)) return null
  const src = assetUrl(base, value.src)

  if (value.media === "video") {
    const reduced = prefersReducedMotion()
    return (
      <video
        src={src}
        poster={value.poster ? assetUrl(base, value.poster) : undefined}
        muted
        loop
        playsInline
        autoPlay={!reduced}
        preload="metadata"
        aria-label={decorative ? undefined : (alt ?? value.alt)}
        className={className}
        style={style}
        onError={() => ctx?.onMediaError?.(src, id)}
        {...videoProps}
      />
    )
  }

  let computedSrcSet = srcSet
  if (!computedSrcSet) {
    const entries = RESPONSIVE_WIDTHS.map((w) => {
      const transformed = cloudflareImageUrl(src, { width: w, quality: 82, format: "auto" })
      return transformed ? `${transformed} ${w}w` : null
    }).filter((entry): entry is string => entry !== null)
    if (entries.length > 0) computedSrcSet = entries.join(", ")
  }

  return (
    <img
      src={src}
      srcSet={computedSrcSet}
      sizes={computedSrcSet ? (sizes ?? "100vw") : sizes}
      alt={decorative ? "" : (alt ?? value.alt)}
      width={width ?? value.width}
      height={height ?? value.height}
      loading={loading ?? (priority ? "eager" : "lazy")}
      decoding={decoding ?? "async"}
      fetchPriority={fetchPriority ?? (priority ? "high" : undefined)}
      className={className}
      style={style}
      draggable={false}
      onError={(event) => {
        onError?.(event)
        ctx?.onMediaError?.(src, id)
      }}
      {...imgRest}
    />
  )
}
