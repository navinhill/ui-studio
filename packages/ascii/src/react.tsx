"use client";
/*
 * <Ascii>: a piece in React, with ui-studio theme-bridge support (native, theme-ink, theme-palette).
 * Part of @navin_hill/ascii (derived from ascii.rest by @bas3line, MIT licensed).
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { banner, type BannerOptions } from "./banner.ts";
import { canvas, isPiece, load, type PieceName } from "./library.ts";
import { mount, type MountOptions } from "./mount.ts";
import { readStudioThemePalette, remapPieceToTheme, type AsciiColorMode } from "./theme-bridge.ts";
import type { Piece } from "./types.ts";

export interface AsciiProps {
  /** A piece module, from "@navin_hill/ascii/pieces", or a piece's file name to load on demand. */
  piece: Piece | PieceName;
  /** The piece's option overrides, and `fps` to override its frame rate. */
  options?: MountOptions;
  /** What the picture shows, for screen readers. The piece's name otherwise. */
  label?: string;
  /** Draws a coloured piece as text in one ink, in a <pre> like any other. Alias for colorMode="theme-ink". */
  mono?: boolean;
  /** Color rendering mode: "native" (authored palette), "theme-ink" (currentColor), or "theme-palette" (live CSS tokens). */
  colorMode?: AsciiColorMode;
  /** Pause animation on the first frame (t=0) when true. */
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function Ascii({
  piece,
  options,
  label,
  mono = false,
  colorMode,
  paused = false,
  className,
  style,
}: AsciiProps) {
  const ref = useRef<HTMLElement>(null);
  const [loaded, setLoaded] = useState<Piece | null>(null);
  const [themeRevision, setThemeRevision] = useState(0);
  const effectiveColorMode: AsciiColorMode = colorMode ?? (mono ? "theme-ink" : "native");
  const mod = typeof piece === "string" ? loaded : piece;

  useEffect(() => {
    if (typeof piece !== "string" || !isPiece(piece)) return;
    let live = true;
    setLoaded(null);
    load[piece]().then((m) => live && setLoaded(m));
    return () => {
      live = false;
    };
  }, [piece]);

  // Re-sample CSS theme variables live when theme-palette mode is active.
  useEffect(() => {
    if (effectiveColorMode !== "theme-palette" || typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => setThemeRevision((n) => n + 1));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class", "data-theme-mode"] });
    return () => observer.disconnect();
  }, [effectiveColorMode]);

  const effectivePiece = useMemo(() => {
    if (!mod) return null;
    if (effectiveColorMode === "native") return mod;
    const stops = effectiveColorMode === "theme-palette" ? readStudioThemePalette(ref.current) : null;
    return remapPieceToTheme(mod, effectiveColorMode, stops);
  }, [mod, effectiveColorMode, themeRevision]);

  const mountOptions = useMemo<MountOptions>(() => {
    const base = options ? { ...options } : {};
    if (paused) base.fps = 0;
    return base;
  }, [options, paused]);

  const key = JSON.stringify(mountOptions);
  useEffect(() => {
    if (!effectivePiece || !ref.current) return;
    return mount(ref.current, effectivePiece, JSON.parse(key) as MountOptions);
  }, [effectivePiece, key, effectiveColorMode]);

  const onCanvas =
    effectiveColorMode !== "theme-ink" &&
    (typeof piece === "string" ? canvas.has(piece) : Boolean(piece.meta.palette));
  const name = typeof piece === "string" ? piece : piece.meta.name;
  const props = { role: "img", "aria-label": label ?? mod?.meta.name ?? name, className, style };
  return onCanvas ? (
    <canvas ref={ref as RefObject<HTMLCanvasElement>} {...props} />
  ) : (
    <pre ref={ref as RefObject<HTMLPreElement>} {...props} />
  );
}

export interface BannerProps extends BannerOptions {
  /** The text, in block letters. */
  text: string;
  /** What the picture shows, for screen readers. The text otherwise. */
  label?: string;
  /** Draws a coloured banner as text in one ink, in a <pre>. */
  mono?: boolean;
  /** Color mode for the banner surface. */
  colorMode?: AsciiColorMode;
  /** Overrides its frame rate. */
  fps?: number;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function Banner({ text, label, mono, colorMode, fps, paused, className, style, ...options }: BannerProps) {
  const key = JSON.stringify([text, options]);
  const piece = useMemo(() => {
    const [t, o] = JSON.parse(key) as [string, BannerOptions];
    try {
      return banner(t, o);
    } catch (error) {
      console.warn("<Banner> could not draw:", error);
      return null;
    }
  }, [key]);
  if (!piece) return null;
  return (
    <Ascii
      piece={piece}
      options={fps ? { fps } : undefined}
      label={label ?? piece.meta.name}
      mono={mono}
      colorMode={colorMode}
      paused={paused}
      className={className}
      style={style}
    />
  );
}

export type { AsciiColorMode, BannerOptions, MountOptions, Piece, PieceName };
