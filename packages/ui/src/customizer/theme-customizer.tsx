'use client';

import { useMemo, useState } from 'react';

import {
  Check,
  Copy,
  Monitor,
  Moon,
  RotateCcw,
  Save,
  Sun,
  X,
} from 'lucide-react';

import { Button } from '@navin_hill/ui-studio/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@navin_hill/ui-studio/dialog';
import { Input } from '@navin_hill/ui-studio/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@navin_hill/ui-studio/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@navin_hill/ui-studio/tabs';
import { toast } from '@navin_hill/ui-studio/toast';
import { cn } from '@navin_hill/ui-studio/utils';

import { useTheme } from '../store/theme-provider';
import { colorFormatter, type ColorFormat } from '../theme/color-converter';
import { defaultThemeState } from '../theme/config';
import {
  getAppliedThemeFont,
  monoFonts,
  sansSerifFonts,
  serifFonts,
} from '../theme/fonts';
import { getPresetThemeStyles, presets } from '../theme/presets';
import { STYLES } from '../theme/styles';
import { generateThemeCode } from '../theme/theme-style-generator';
import type { ThemeStyleProps } from '../theme/types';
import { ColorSwatch } from './color-swatch';
import { SliderWithInput } from './slider-with-input';

const COLOR_GROUPS: {
  group: string;
  keys: (keyof ThemeStyleProps)[];
  labels: string[];
}[] = [
  {
    group: 'Brand',
    keys: [
      'primary',
      'primary-foreground',
      'secondary',
      'secondary-foreground',
      'destructive',
    ],
    labels: [
      'Primary',
      'Primary Foreground',
      'Secondary',
      'Secondary Foreground',
      'Destructive',
    ],
  },
  {
    group: 'Base',
    keys: [
      'background',
      'foreground',
      'card',
      'card-foreground',
      'popover',
      'popover-foreground',
    ],
    labels: [
      'Background',
      'Foreground',
      'Card',
      'Card Foreground',
      'Popover',
      'Popover Foreground',
    ],
  },
  {
    group: 'Other',
    keys: [
      'muted',
      'muted-foreground',
      'accent',
      'accent-foreground',
      'border',
      'input',
      'ring',
    ],
    labels: [
      'Muted',
      'Muted Foreground',
      'Accent',
      'Accent Foreground',
      'Border',
      'Input',
      'Ring',
    ],
  },
  {
    group: 'Sidebar',
    keys: [
      'sidebar',
      'sidebar-foreground',
      'sidebar-primary',
      'sidebar-primary-foreground',
      'sidebar-accent',
      'sidebar-accent-foreground',
      'sidebar-border',
      'sidebar-ring',
    ],
    labels: [
      'Sidebar',
      'Sidebar Foreground',
      'Sidebar Primary',
      'Sidebar Primary Fg',
      'Sidebar Accent',
      'Sidebar Accent Fg',
      'Sidebar Border',
      'Sidebar Ring',
    ],
  },
  {
    group: 'Charts',
    keys: ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'],
    labels: ['Chart 1', 'Chart 2', 'Chart 3', 'Chart 4', 'Chart 5'],
  },
];

const STYLE_KEYS: (keyof ThemeStyleProps)[] = [
  'font-sans',
  'font-serif',
  'font-mono',
  'radius',
  'letter-spacing',
  'spacing',
];

function resolveMode(mode: 'light' | 'dark' | 'system'): 'light' | 'dark' {
  if (mode === 'system') {
    return typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)')?.matches
      ? 'dark'
      : 'light';
  }
  return mode;
}

function ModeToggle() {
  const mode = useTheme((s) => s.mode);
  const setMode = useTheme((s) => s.setMode);

  const modes = [
    { value: 'light', label: 'Light mode', Icon: Sun },
    { value: 'dark', label: 'Dark mode', Icon: Moon },
    { value: 'system', label: 'System mode', Icon: Monitor },
  ] as const;

  return (
    <div
      role="group"
      aria-label="Color mode"
      className="border-input flex shrink-0 items-center gap-0.5 rounded-md border p-0.5"
    >
      {modes.map(({ value, label, Icon }) => {
        const active = mode === value;
        return (
          <Button
            key={value}
            variant="ghost"
            size="icon-sm"
            className={cn(active && 'bg-accent text-accent-foreground')}
            onClick={() => setMode(value)}
            aria-label={label}
            aria-pressed={active}
          >
            <Icon className="size-4" />
          </Button>
        );
      })}
    </div>
  );
}

function PresetSelect() {
  const preset = useTheme((s) => s.preset);
  const setPreset = useTheme((s) => s.setPreset);
  const setStyles = useTheme((s) => s.setStyles);

  const names = useMemo(() => {
    const all = Object.keys(presets);
    const withBadge = all.filter((n) => presets[n]?.meta?.badge);
    const without = all.filter((n) => !presets[n]?.meta?.badge);
    withBadge.sort((a, b) => a.localeCompare(b));
    without.sort((a, b) => a.localeCompare(b));
    return ['default', ...withBadge, ...without.filter((n) => n !== 'default')];
  }, []);

  return (
    <Select
      value={preset ?? 'default'}
      onValueChange={(name) => {
        if (!name) return;
        setPreset(name);
        setStyles(getPresetThemeStyles(name));
      }}
    >
      <SelectTrigger size="sm" className="w-full" aria-label="Theme preset">
        {/* base-ui resolves the trigger label from the raw value, which would
            read "default" (or blank for the empty-string Custom state) — name
            it explicitly instead. */}
        <SelectValue>
          {(preset ?? 'default') === 'default'
            ? 'Default'
            : `${preset}${presets[preset ?? '']?.meta?.badge ? ` (${presets[preset ?? '']?.meta?.badge})` : ''}`}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {names.map((name) => {
          const badge = presets[name]?.meta?.badge;
          return (
            <SelectItem key={name} value={name}>
              {name === 'default' ? 'Default' : name}
              {badge ? ` (${badge})` : ''}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}

function StyleSelect() {
  const style = useTheme((s) => s.style);
  const setStyle = useTheme((s) => s.setStyle);

  return (
    <Select
      value={style ?? ''}
      onValueChange={(value) => setStyle(value || null)}
    >
      <SelectTrigger size="sm" className="w-full" aria-label="Style">
        <SelectValue>
          {style
            ? (STYLES.find((s) => s.name === style)?.title ?? style)
            : 'Custom'}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="">Custom</SelectItem>
        {STYLES.map((s) => (
          <SelectItem key={s.name} value={s.name}>
            {s.title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function FontSelect({
  label,
  fontKey,
  fonts,
  defaultValue,
}: {
  label: string;
  fontKey: 'font-sans' | 'font-serif' | 'font-mono';
  fonts: Record<string, string>;
  defaultValue: string;
}) {
  const updateBoth = useTheme((s) => s.updateBothStyles);
  const styles = useTheme((s) => s.styles);
  const mode = useTheme((s) => s.mode);
  const current = getAppliedThemeFont(
    styles[resolveMode(mode)] as Partial<ThemeStyleProps>,
    fontKey,
  );

  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground w-12 shrink-0 text-xs">
        {label}
      </span>
      <Select
        value={current ?? 'System'}
        onValueChange={(name) => {
          const byName = name ? fonts[name] : undefined;
          updateBoth({ [fontKey]: byName ?? defaultValue });
        }}
      >
        <SelectTrigger
          size="sm"
          className="w-full"
          aria-label={`${label} font`}
        >
          <SelectValue>
            {current && fonts[current] ? current : 'System'}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="System">System</SelectItem>
          {Object.keys(fonts).map((name) => (
            <SelectItem key={name} value={name}>
              <span style={{ fontFamily: fonts[name] }}>{name}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function CopyDialog() {
  const styles = useTheme((s) => s.styles);
  const [format, setFormat] = useState<ColorFormat>('oklch');
  const [copied, setCopied] = useState(false);

  const css = useMemo(() => {
    const themeStyles = {
      light: { ...defaultThemeState.light, ...styles.light },
      dark: { ...defaultThemeState.dark, ...styles.dark },
      css: styles.css,
    };
    return generateThemeCode(themeStyles, format);
  }, [styles, format]);

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label="Copy theme CSS" />
        }
      >
        <Copy className="size-4" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-[720px]">
        <DialogHeader>
          <DialogTitle>Theme variables</DialogTitle>
          <DialogDescription>
            Copy these CSS variables to use your theme elsewhere.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Select
            value={format}
            onValueChange={(value) => setFormat(value as ColorFormat)}
          >
            <SelectTrigger size="sm" className="w-fit" aria-label="Format">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="oklch">OKLCH</SelectItem>
              <SelectItem value="hsl">HSL</SelectItem>
              <SelectItem value="rgb">RGB</SelectItem>
              <SelectItem value="hex">HEX</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative overflow-hidden rounded-md border">
            <pre className="bg-muted/40 max-h-80 overflow-auto p-4 font-mono text-xs">
              {css}
            </pre>
            <Button
              size="icon-sm"
              variant="secondary"
              className="absolute top-2 right-2"
              onClick={() => {
                navigator.clipboard.writeText(css);
                setCopied(true);
                toast.add({ title: 'Theme variables copied' });
                setTimeout(() => setCopied(false), 1500);
              }}
              aria-label="Copy CSS"
            >
              {copied ? (
                <Check className="size-3.5" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SavedThemes({ resetToDefault }: { resetToDefault: () => void }) {
  const saveTheme = useTheme((s) => s.saveTheme);
  const savedThemes = useTheme((s) => s.savedThemes);
  const applySavedTheme = useTheme((s) => s.applySavedTheme);
  const deleteSavedTheme = useTheme((s) => s.deleteSavedTheme);
  const setStyles = useTheme((s) => s.setStyles);
  const [name, setName] = useState('');

  return (
    <div className="flex flex-col gap-2 border-t pt-3">
      <div className="flex items-center gap-1">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Theme name"
          className="h-8 flex-1"
          aria-label="Theme name"
        />
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Save theme"
          onClick={() => {
            if (!name.trim()) return;
            if (saveTheme(name)) {
              toast.add({ title: `Theme "${name.trim()}" saved` });
              setName('');
            } else {
              toast.add({ title: 'Name already exists' });
            }
          }}
        >
          <Save className="size-4" />
        </Button>
        <div className="bg-border mx-1 h-5 w-px" aria-hidden="true" />
        <CopyDialog />
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Reset theme to default"
          onClick={() => {
            resetToDefault();
            toast.add({ title: 'Theme reset to default' });
          }}
        >
          <RotateCcw className="size-4" />
        </Button>
      </div>
      {savedThemes.length > 0 && (
        <div className="flex flex-col">
          {savedThemes.map((t) => (
            <div
              key={t.name}
              className="group hover:bg-muted flex items-center justify-between rounded-md px-2 py-1 text-sm"
            >
              <button
                type="button"
                className="flex-1 text-left"
                onClick={() => {
                  applySavedTheme(t.name);
                  setStyles(t.styles);
                  toast.add({ title: `Theme "${t.name}" applied` });
                }}
              >
                {t.name}
              </button>
              <Button
                size="icon-xs"
                variant="ghost"
                className="opacity-0 group-hover:opacity-100"
                onClick={() => deleteSavedTheme(t.name)}
                aria-label={`Delete ${t.name}`}
              >
                <X className="size-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * The theme generator body, without its own sheet chrome. Rendered inside the
 * unified Studio settings sheet so there is one panel host, not two.
 */
export function ThemeCustomizerPanel() {
  const mode = useTheme((s) => s.mode);
  const styles = useTheme((s) => s.styles);
  const updateModeStyles = useTheme((s) => s.updateModeStyles);
  const updateBoth = useTheme((s) => s.updateBothStyles);
  const resetToDefault = useTheme((s) => s.resetToDefault);

  const modeStyles = (styles[resolveMode(mode)] ??
    {}) as Partial<ThemeStyleProps>;

  const setColor = (key: keyof ThemeStyleProps, value: string) => {
    if (STYLE_KEYS.includes(key)) {
      updateBoth({ [key]: value });
      return;
    }
    updateModeStyles(mode, { [key]: colorFormatter(value, 'oklch') });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <ModeToggle />
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-2">
          <StyleSelect />
          <PresetSelect />
        </div>
      </div>

      <Tabs defaultValue="colors" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="colors">Colors</TabsTrigger>
          <TabsTrigger value="typography">Typography</TabsTrigger>
          <TabsTrigger value="other">Other</TabsTrigger>
        </TabsList>

        <TabsContent value="colors" className="flex flex-col gap-4 pt-2">
          {COLOR_GROUPS.map((g) => (
            <section key={g.group} className="flex flex-col gap-1.5">
              <span className="text-muted-foreground text-xs font-medium">
                {g.group}
              </span>
              <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
                {g.keys.map((key, j) => (
                  <ColorSwatch
                    key={key as string}
                    label={g.labels[j] ?? String(key)}
                    value={
                      (modeStyles[key] as string) ??
                      defaultThemeState.light[key] ??
                      ''
                    }
                    onChange={(v) => setColor(key, v)}
                  />
                ))}
              </div>
            </section>
          ))}
        </TabsContent>

        <TabsContent value="typography" className="flex flex-col gap-3 pt-2">
          <FontSelect
            label="Sans"
            fontKey="font-sans"
            fonts={sansSerifFonts}
            defaultValue={defaultThemeState.light['font-sans'] ?? ''}
          />
          <FontSelect
            label="Serif"
            fontKey="font-serif"
            fonts={serifFonts}
            defaultValue={defaultThemeState.light['font-serif'] ?? ''}
          />
          <FontSelect
            label="Mono"
            fontKey="font-mono"
            fonts={monoFonts}
            defaultValue={defaultThemeState.light['font-mono'] ?? ''}
          />
          <SliderWithInput
            value={parseFloat(
              (modeStyles['letter-spacing'] ?? '0em').replace('em', ''),
            )}
            onChange={(v) => updateBoth({ 'letter-spacing': `${v}em` })}
            min={-0.25}
            max={0.25}
            step={0.025}
            unit="em"
            label="Letter Spacing"
          />
        </TabsContent>

        <TabsContent value="other" className="flex flex-col gap-4 pt-2">
          <SliderWithInput
            value={parseFloat(
              (modeStyles.radius ?? '0.625rem').replace('rem', ''),
            )}
            onChange={(v) => updateBoth({ radius: `${v}rem` })}
            min={0}
            max={2.5}
            step={0.025}
            unit="rem"
            label="Radius"
          />
          <SliderWithInput
            value={parseFloat(
              (modeStyles.spacing ?? '0.25rem').replace('rem', ''),
            )}
            onChange={(v) => updateBoth({ spacing: `${v}rem` })}
            min={0.15}
            max={0.35}
            step={0.01}
            unit="rem"
            label="Spacing"
          />
          <section className="flex flex-col gap-1.5">
            <span className="text-muted-foreground text-xs font-medium">
              Shadow
            </span>
            <ColorSwatch
              label="Color"
              value={modeStyles['shadow-color'] ?? 'hsl(0 0% 0%)'}
              onChange={(v) => updateBoth({ 'shadow-color': v })}
            />
            <SliderWithInput
              value={parseFloat(modeStyles['shadow-opacity'] ?? '0.1')}
              onChange={(v) => updateBoth({ 'shadow-opacity': String(v) })}
              min={0}
              max={1}
              step={0.01}
              unit=""
              label="Opacity"
            />
            <SliderWithInput
              value={parseFloat(
                (modeStyles['shadow-blur'] ?? '3px').replace('px', ''),
              )}
              onChange={(v) => updateBoth({ 'shadow-blur': `${v}px` })}
              min={0}
              max={50}
              step={0.5}
              unit="px"
              label="Blur"
            />
            <SliderWithInput
              value={parseFloat(
                (modeStyles['shadow-offset-y'] ?? '1px').replace('px', ''),
              )}
              onChange={(v) => updateBoth({ 'shadow-offset-y': `${v}px` })}
              min={-50}
              max={50}
              step={0.5}
              unit="px"
              label="Offset Y"
            />
          </section>
        </TabsContent>
      </Tabs>

      <SavedThemes resetToDefault={resetToDefault} />
    </div>
  );
}
