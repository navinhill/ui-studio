'use client';

import { useEffect, useState } from 'react';

import { Input } from '@navin_hill/ui-studio/input';
import { Label } from '@navin_hill/ui-studio/label';
import { Slider } from '@navin_hill/ui-studio/slider';

interface SliderWithInputProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  label: string;
  unit?: string;
}

export function SliderWithInput({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  unit = 'px',
}: SliderWithInputProps) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const id = `slider-${label.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div className="mb-3">
      <div className="mb-1.5 flex items-center justify-between">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <div className="flex items-center gap-1">
          <Input
            id={`input-${label.replace(/\s+/g, '-').toLowerCase()}`}
            type="number"
            value={localValue}
            onChange={(e) => {
              const next = Number(e.target.value);
              setLocalValue(next);
              onChange(next);
            }}
            min={min}
            max={max}
            step={step}
            className="h-6 w-18 px-2 text-xs"
          />
          {unit && (
            <span className="text-muted-foreground text-xs">{unit}</span>
          )}
        </div>
      </div>
      <Slider
        value={[localValue]}
        min={min}
        max={max}
        step={step}
        onValueChange={(value, eventDetails) => {
          void eventDetails;
          const values = typeof value === 'number' ? [value] : value;
          const next = values[0] ?? localValue;
          setLocalValue(next);
          onChange(next);
        }}
        className="py-1"
      />
    </div>
  );
}
