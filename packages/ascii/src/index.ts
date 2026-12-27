/*
 * @navin_hill/ascii — animated ASCII art, 267 pieces, layered scene studio,
 * image/SVG synthesizer, banner composer, authoring kit, SVG & terminal output.
 * Derived from ascii.rest by @bas3line (https://github.com/bas3line), MIT licensed.
 */
export { mount, type MountOptions } from "./mount.ts";
export { canvas, isPiece, load, names, type PieceName } from "./library.ts";
export {
  readStudioThemePalette,
  remapPieceToTheme,
  type AsciiColorMode,
  type ThemePaletteStops,
} from "./theme-bridge.ts";
export type { Category, Env, Frame, Meta, Options, Piece, PieceParam, PieceSchema } from "./types.ts";
