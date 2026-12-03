// Siderail collapse: how the left/right icon rails appear when collapsed.
export const SIDERAIL_COLLAPSE_OPTIONS = [
  { label: 'Icons', value: 'icons' },
  { label: 'Hidden', value: 'hidden' },
] as const;
export const SIDERAIL_COLLAPSE_VALUES = SIDERAIL_COLLAPSE_OPTIONS.map(
  (v) => v.value,
);
export type SiderailCollapse = (typeof SIDERAIL_COLLAPSE_VALUES)[number];
