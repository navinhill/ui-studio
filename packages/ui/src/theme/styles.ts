import type { StyleDef } from './types';

export const STYLES: StyleDef[] = [
  { name: 'vega', title: 'Vega', description: 'Clean, neutral, and familiar' },
  { name: 'nova', title: 'Nova', description: 'Reduced padding and margins' },
  {
    name: 'maia',
    title: 'Maia',
    description: 'Rounded, with generous spacing.',
  },
  {
    name: 'lyra',
    title: 'Lyra',
    description: 'Boxy and sharp. For mono fonts.',
  },
  { name: 'mira', title: 'Mira', description: 'Made for compact interfaces.' },
  { name: 'luma', title: 'Luma', description: 'Fluid, luminous, and soft.' },
  { name: 'sera', title: 'Sera', description: 'Editorial and typographic.' },
  { name: 'rhea', title: 'Rhea', description: 'Like Luma but compact.' },
] as const;

export type StyleName = (typeof STYLES)[number]['name'];
