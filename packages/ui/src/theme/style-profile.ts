import { fonts } from './fonts';
import type { ThemeStyleProps } from './types';

/**
 * Each shadcn.com style has a distinct visual signature. shadcn's own styles
 * are primarily a `.cn-*` component-appearance layer, but their *identity* is
 * captured by the per-style design-system config (radius preset + font pairing).
 *
 * Admin's components are built on base-ui + semantic Tailwind tokens (not the
 * `.cn-*` layer), so we express each style as the token profile that actually
 * applies here: corner radius + the font stack. Selecting a style live-applies
 * this profile (both light and dark) via the theme store. Colors are orthogonal
 * and come from the separate preset/theme dimensions.
 */
export type StyleTokenPatch = Pick<
  ThemeStyleProps,
  'radius' | 'font-sans' | 'font-serif' | 'font-mono'
>;

export const STYLE_PROFILES: Record<string, StyleTokenPatch> = {
  // Clean, neutral, and familiar.
  vega: {
    radius: '0.5rem',
    'font-sans': fonts.Inter,
    'font-serif': fonts.Merriweather,
    'font-mono': fonts['Geist Mono'],
  },
  // Reduced padding and margins → tighter radius.
  nova: {
    radius: '0.375rem',
    'font-sans': fonts.Geist,
    'font-serif': fonts.Merriweather,
    'font-mono': fonts['Geist Mono'],
  },
  // Rounded, with generous spacing.
  maia: {
    radius: '0.75rem',
    'font-sans': fonts.Poppins,
    'font-serif': fonts['Playfair Display'],
    'font-mono': fonts['Fira Code'],
  },
  // Boxy and sharp, made for mono fonts.
  lyra: {
    radius: '0rem',
    'font-sans': fonts['Space Grotesk'],
    'font-serif': fonts.Merriweather,
    'font-mono': fonts['JetBrains Mono'],
  },
  // Compact interfaces → tighter radius, small type.
  mira: {
    radius: '0.375rem',
    'font-sans': fonts.Inter,
    'font-serif': fonts.Merriweather,
    'font-mono': fonts['IBM Plex Mono'],
  },
  // Fluid, luminous, and soft.
  luma: {
    radius: '1rem',
    'font-sans': fonts.Lato,
    'font-serif': fonts.Lora,
    'font-mono': fonts['Source Code Pro'],
  },
  // Editorial and typographic → serif forward.
  sera: {
    radius: '0.5rem',
    'font-sans': fonts['Playfair Display'],
    'font-serif': fonts['Playfair Display'],
    'font-mono': fonts['Source Code Pro'],
  },
  // Like Luma but compact.
  rhea: {
    radius: '0.625rem',
    'font-sans': fonts.Inter,
    'font-serif': fonts.Lora,
    'font-mono': fonts['Source Code Pro'],
  },
};

const FALLBACK_STYLE: StyleTokenPatch = {
  radius: '0.5rem',
  'font-sans': fonts.Inter,
  'font-serif': fonts.Merriweather,
  'font-mono': fonts['Geist Mono'],
};

export function getStyleTokenPatch(name: string): StyleTokenPatch {
  return STYLE_PROFILES[name] ?? STYLE_PROFILES.vega ?? FALLBACK_STYLE;
}
