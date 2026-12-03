'use client';

import { lazy, Suspense, useState } from 'react';

import { useAppManifests } from '@navin_hill/ui-studio-shell/registry/registry-provider';
import { collectAppSettings } from '@navin_hill/ui-studio-shell/registry/settings';
import { ThemeCustomizerPanel } from '@navin_hill/ui-studio/customizer';
import { ShellSurfaceSelect } from '@navin_hill/ui-studio/shell-surface-select';

import { ScrollArea } from '@navin_hill/ui-studio/scroll-area';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@navin_hill/ui-studio/sheet';
import { cn } from '@navin_hill/ui-studio/utils';

import { NavCustomization } from './nav-customization';

type SettingsSection = 'theme' | 'layout' | 'navigation';

const SECTIONS: {
  id: SettingsSection;
  label: string;
}[] = [
  { id: 'theme', label: 'Theme' },
  { id: 'layout', label: 'Layout' },
  { id: 'navigation', label: 'Navigation' },
];

/**
 * The single Studio settings surface: theme generator, shell layout, and
 * navigation all live here behind one header icon. The section switch is a
 * grouped text tab in the shell header's menu style — no rail, no blur: the
 * workbench stays fully visible so dials preview live as they move.
 */
export function SettingsSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [sectionKey, setSectionKey] = useState<string>('theme');
  const manifests = useAppManifests();

  // Imported apps contribute their settings sections through the registry's
  // canonical collector (the single source for key namespacing + flattening),
  // so this sheet never re-derives the appId:id key by hand.
  const appSections = collectAppSettings(manifests).map((appSection) => ({
    key: appSection.key,
    label: appSection.label,
    render: appSection.render,
  }));

  const allSections = [
    ...SECTIONS.map((s) => ({ key: s.id, ...s, isApp: false as const })),
    ...appSections.map((s) => ({ ...s, isApp: true as const })),
  ];

  const section =
    allSections.find((s) => s.key === sectionKey) ?? allSections[0]!;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        // No dim, no blur — theme and nav changes must be watchable live on
        // the workbench behind the sheet.
        overlayClassName="bg-transparent supports-backdrop-filter:backdrop-blur-none"
        className="bg-popover w-full gap-0 p-0 sm:max-w-2xl"
      >
        <SheetHeader className="h-10 min-h-0 flex-row items-center gap-2 border-b px-2 py-0 pr-12">
          <SheetTitle className="sr-only">Studio Settings</SheetTitle>
          <nav
            aria-label="Settings sections"
            role="tablist"
            className="flex min-w-0 items-center gap-0.5 overflow-x-auto"
          >
            {allSections.map(({ key, label }) => {
              const active = sectionKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  data-test={`settings-tab-${key}`}
                  onClick={() => setSectionKey(key)}
                  aria-selected={active}
                  className={cn(
                    'shrink-0 rounded-md px-2 py-1.5 text-xs transition-colors',
                    active
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              );
            })}
          </nav>
        </SheetHeader>

        <ScrollArea className="min-h-0 min-w-0 flex-1">
          <div className="flex min-w-0 flex-col gap-4 p-4">
            {sectionKey === 'theme' && <ThemeCustomizerPanel />}
            {sectionKey === 'layout' && <ShellSurfaceSelect />}
            {sectionKey === 'navigation' && <NavCustomization />}
            {section.isApp &&
              (section.render ? (
                <Suspense fallback={null}>
                  <AppSettingsSectionRenderer render={section.render} />
                </Suspense>
              ) : (
                <p className="text-muted-foreground text-sm">
                  This app has not exposed a settings surface yet.
                </p>
              ))}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

function AppSettingsSectionRenderer({
  render,
}: {
  render: () => Promise<{ default: React.ComponentType }>;
}) {
  const Component = lazy(render);
  return <Component />;
}
