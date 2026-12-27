/*
 * ui-studio theme bridge for @navin_hill/ascii.
 * Lets any ASCII piece render in its authored native 64-color palette,
 * monochrome theme ink (--foreground), or dynamically remapped across
 * live ui-studio OKLCH CSS tokens (--background, --primary, --chart-1..5, --foreground).
 */
import type { Piece } from "./types.ts";

export type AsciiColorMode = "native" | "theme-ink" | "theme-palette";

type RGB = [number, number, number];

let probeCtx: CanvasRenderingContext2D | null = null;

function cssColorToRgb(value: string): RGB | null {
  if (typeof document === "undefined") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!probeCtx) {
    const c = document.createElement("canvas");
    c.width = 1;
    c.height = 1;
    probeCtx = c.getContext("2d", { willReadFrequently: true });
  }
  if (!probeCtx) return null;
  probeCtx.clearRect(0, 0, 1, 1);
  probeCtx.fillStyle = "#000000";
  probeCtx.fillStyle = trimmed;
  probeCtx.fillRect(0, 0, 1, 1);
  const d = probeCtx.getImageData(0, 0, 1, 1).data;
  return [d[0]!, d[1]!, d[2]!];
}

function parseHex(hex: string): RGB {
  const clean = hex.replace(/^#/, "");
  const full = clean.length === 3
    ? clean[0]! + clean[0]! + clean[1]! + clean[1]! + clean[2]! + clean[2]!
    : clean.padEnd(6, "0");
  const n = Number.parseInt(full.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: RGB): string {
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${ch(r)}${ch(g)}${ch(b)}`;
}

function luma([r, g, b]: RGB): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

export interface ThemePaletteStops {
  ground: string;
  stops: string[];
}

/** Reads resolved #rrggbb stops from the active ui-studio CSS custom properties. */
export function readStudioThemePalette(el?: HTMLElement | null): ThemePaletteStops | null {
  if (typeof document === "undefined" || typeof getComputedStyle === "undefined") return null;
  const target = el ?? document.documentElement;
  const cs = getComputedStyle(target);
  const read = (name: string) => {
    const raw = cs.getPropertyValue(name);
    if (!raw) return null;
    const rgb = cssColorToRgb(raw);
    return rgb ? toHex(rgb) : null;
  };
  const bg = read("--card") ?? read("--background") ?? "#111515";
  const fg = read("--foreground") ?? "#f7f6f2";
  const primary = read("--primary") ?? "#2e6d6e";
  const secondary = read("--secondary") ?? bg;
  const charts = [
    read("--chart-1"),
    read("--chart-2"),
    read("--chart-3"),
    read("--chart-4"),
    read("--chart-5"),
  ].filter((v): v is string => Boolean(v));

  const rawStops = [bg, secondary, primary, ...charts, fg];
  const unique = [...new Set(rawStops)];
  return { ground: bg, stops: unique };
}

/**
 * Remaps a piece's palette and ground according to `colorMode`.
 * - "native": returns the piece untouched
 * - "theme-ink": removes palette/ground so the piece renders in currentColor
 * - "theme-palette": maps palette entries by luminance across active theme stops
 */
export function remapPieceToTheme(
  piece: Piece,
  colorMode: AsciiColorMode,
  themeStops?: ThemePaletteStops | null,
): Piece {
  if (colorMode === "native") return piece;
  if (colorMode === "theme-ink") {
    const { palette: _p, ground: _g, ...rest } = piece.meta;
    return {
      meta: { ...rest },
      default: piece.default,
    };
  }
  const resolved = themeStops ?? readStudioThemePalette();
  if (!resolved || !piece.meta.palette?.length) return piece;

  const groundRgb = parseHex(resolved.ground);
  const darkSurface = luma(groundRgb) < 0.5;
  const stopRgbs = resolved.stops
    .map(parseHex)
    .sort((a, b) => (darkSurface ? luma(a) - luma(b) : luma(b) - luma(a)));

  const srcRgbs = piece.meta.palette.map(parseHex);
  const srcLumas = srcRgbs.map(luma);
  const minL = Math.min(...srcLumas);
  const maxL = Math.max(...srcLumas);
  const span = Math.max(0.001, maxL - minL);

  const remapped = srcRgbs.map((rgb, idx) => {
    const norm = (srcLumas[idx]! - minL) / span;
    const pos = norm * (stopRgbs.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(stopRgbs.length - 1, lo + 1);
    const frac = pos - lo;
    const base = mixRgb(stopRgbs[lo]!, stopRgbs[hi]!, frac);
    // Slight subtle tint retention for chromatic variety when stops are close.
    return toHex(mixRgb(base, rgb, 0.08));
  });

  return {
    meta: {
      ...piece.meta,
      palette: remapped,
      ground: piece.meta.ground ? resolved.ground : undefined,
    },
    default: piece.default,
  };
}
