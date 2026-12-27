/*
 * Measures candidate EDGE + FILL glyph ink distributions in GX x GY blocks
 * using a pure browser <canvas> (zero native opentype/sharp dependencies).
 */
import { CH, CW, EDGE, FILL, GX, GY, type Glyph } from "./logo.ts";

let cached: Glyph[] | null = null;

/** Computes normalized GX x GY block ink vectors for every candidate logo glyph. */
export function measureGlyphShapes(fontFamily = "ui-monospace, 'IBM Plex Mono', 'Geist Mono', monospace"): Glyph[] {
  if (cached) return cached;
  const chars = [...new Set([...EDGE, FILL])];
  if (typeof document === "undefined") {
    return chars.map((ch, idx) => ({
      ch,
      v: Array.from({ length: GX * GY }, () => Number(((idx + 1) / chars.length).toFixed(5))),
    }));
  }
  const canvas = document.createElement("canvas");
  canvas.width = chars.length * CW;
  canvas.height = CH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return chars.map((ch) => ({ ch, v: new Array<number>(GX * GY).fill(0.5) }));
  }
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.font = `${Math.round((CW * 10) / 6)}px ${fontFamily}`;
  ctx.textBaseline = "alphabetic";
  const base = 0.79 * CH;
  chars.forEach((ch, i) => {
    ctx.fillText(ch, i * CW, base);
  });
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const glyphs = chars.map((ch, i) => {
    const v: number[] = [];
    for (let by = 0; by < GY; by++) {
      for (let bx = 0; bx < GX; bx++) {
        let sum = 0;
        let n = 0;
        const y0 = Math.floor((by * CH) / GY);
        const y1 = Math.floor(((by + 1) * CH) / GY);
        const x0 = Math.floor((bx * CW) / GX);
        const x1 = Math.floor(((bx + 1) * CW) / GX);
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            sum += data[(y * canvas.width + i * CW + x) * 4]! / 255;
            n++;
          }
        }
        v.push(n > 0 ? sum / n : 0);
      }
    }
    return { ch, v };
  });
  const top = Math.max(0.0001, ...glyphs.flatMap((g) => g.v));
  cached = glyphs.map((g) => ({ ch: g.ch, v: g.v.map((x) => +(x / top).toFixed(5)) }));
  return cached;
}
