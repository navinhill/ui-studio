'use client';

import { useEffect, useState } from 'react';

import { colorFormatter } from '../theme/color-converter';

interface ColorSwatchProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/**
 * One dense dial row: picker swatch, name, and the live value — all inline so
 * a whole color group reads as a compact control grid rather than a stack of
 * labeled cards.
 */
export function ColorSwatch({ label, value, onChange }: ColorSwatchProps) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // input[type=color] accepts exactly #rrggbb; anything else (8-digit hex,
  // oklch, a half-typed value) would silently coerce the picker to black.
  const hexMatch = /^#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/.exec(
    colorFormatter(localValue, 'hex'),
  );
  const pickerValue = hexMatch ? `#${hexMatch[1]}` : '#000000';

  return (
    <div className="flex items-center gap-1.5">
      <div
        className="border-input relative flex size-7 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border"
        style={{ backgroundColor: localValue }}
      >
        <input
          type="color"
          value={pickerValue}
          onChange={(e) => {
            setLocalValue(e.target.value);
            onChange(e.target.value);
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label={label}
        />
      </div>
      <span className="text-muted-foreground min-w-0 flex-1 truncate text-xs">
        {label}
      </span>
      <input
        type="text"
        value={localValue}
        onChange={(e) => {
          setLocalValue(e.target.value);
          onChange(e.target.value);
        }}
        className="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-7 w-28 shrink-0 rounded-md border bg-transparent px-2 font-mono text-xs transition-colors outline-none focus-visible:ring-3"
        aria-label={label}
      />
    </div>
  );
}
