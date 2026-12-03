'use client';

import { useTheme } from '@navin_hill/ui-studio/store/theme-provider';
import type { ThemeMode } from '@navin_hill/ui-studio/store/theme-store';
import {
  type LucideIcon,
  Monitor,
  Moon,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@navin_hill/ui-studio/dropdown-menu';
import { ToggleGroup, ToggleGroupItem } from '@navin_hill/ui-studio/toggle-group';

import { SIDERAIL_COLLAPSE_OPTIONS } from '../lib/preferences/layout';
import type {
  PreferenceKey,
  PreferenceValueMap,
} from '../lib/preferences/preferences-config';
import { usePreferencesStore } from '../stores/preferences-provider';

const THEME_MODE_OPTIONS: {
  value: ThemeMode;
  icon: LucideIcon;
  label: string;
}[] = [
  { value: 'light', icon: Sun, label: 'Light' },
  { value: 'dark', icon: Moon, label: 'Dark' },
  { value: 'system', icon: Monitor, label: 'System' },
];

const SIDERAIL_GROUPS: {
  key: PreferenceKey;
  label: string;
  options: ReadonlyArray<{ label: string; value: string }>;
}[] = [
  {
    key: 'siderail_collapse',
    label: 'Siderail Collapse',
    options: SIDERAIL_COLLAPSE_OPTIONS,
  },
];

export function LayoutMenu() {
  const { values, setPreference } = usePreferencesStore(
    useShallow((state) => ({
      values: state.values,
      setPreference: state.setPreference,
    })),
  );
  const themeMode = useTheme((s) => s.mode);
  const setThemeMode = useTheme((s) => s.setMode);
  const openSettings = useTheme((s) => s.setCustomizerOpen);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md px-2 py-1.5 text-xs transition-colors"
          />
        }
      >
        Layout
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56 p-1.5">
        <div className="**:data-[slot=toggle-group]:w-full **:data-[slot=toggle-group-item]:h-8 **:data-[slot=toggle-group-item]:flex-1">
          <ToggleGroup
            size="sm"
            spacing={0}
            variant="outline"
            value={[themeMode]}
            onValueChange={([mode]) => {
              if (!mode) return;
              setThemeMode(mode as ThemeMode);
            }}
          >
            {THEME_MODE_OPTIONS.map(({ value, icon: Icon, label }) => (
              <ToggleGroupItem key={value} value={value} aria-label={label}>
                <Icon className="size-4" />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <DropdownMenuSeparator />

        {SIDERAIL_GROUPS.map((group) => (
          <DropdownMenuGroup key={group.key}>
            <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={values[group.key]}
              onValueChange={(value) => {
                if (!value) return;
                setPreference(
                  group.key,
                  value as PreferenceValueMap[PreferenceKey],
                );
              }}
            >
              {group.options.map((option) => (
                <DropdownMenuRadioItem key={option.value} value={option.value}>
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        ))}

        <DropdownMenuSeparator />

        {/* Surface treatment and the full theme editor live in the settings
            sheet; a dropdown is the wrong host for a per-region matrix. */}
        <DropdownMenuItem onSelect={() => openSettings(true)}>
          <SlidersHorizontal className="text-muted-foreground size-3.5" />
          Studio settings…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
