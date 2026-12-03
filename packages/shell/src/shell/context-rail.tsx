'use client';

import {
  Blocks,
  Files,
  type LucideIcon,
  PanelRightClose,
  PanelRightOpen,
  Search,
} from 'lucide-react';

import { Button } from '@navin_hill/ui-studio/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@navin_hill/ui-studio/tooltip';
import { cn } from '@navin_hill/ui-studio/utils';

import { usePreferencesStore } from '../stores/preferences-provider';
import { useWorkstation } from '../stores/workstation-provider';
import type { ContextTab } from '../stores/workstation-store';

const TABS: { id: ContextTab; icon: LucideIcon; label: string }[] = [
  { id: 'explorer', icon: Files, label: 'Explorer' },
  { id: 'search', icon: Search, label: 'Search' },
  { id: 'extensions', icon: Blocks, label: 'Extensions' },
];

export function ContextRail() {
  const contextOpen = useWorkstation((state) => state.contextOpen);
  const activeContextTab = useWorkstation((state) => state.activeContextTab);
  const setContextOpen = useWorkstation((state) => state.setContextOpen);
  const setActiveContextTab = useWorkstation(
    (state) => state.setActiveContextTab,
  );
  const siderailCollapse = usePreferencesStore(
    (state) => state.values.siderail_collapse,
  );

  // Hidden-config rails are revealed only when the header toggle opens rail + panel.
  if (siderailCollapse === 'hidden' && !contextOpen) return null;

  const handleClick = (tab: ContextTab) => {
    if (contextOpen && activeContextTab === tab) {
      setContextOpen(false);
    } else {
      setActiveContextTab(tab);
      setContextOpen(true);
    }
  };

  return (
    <aside className="ws-region ws-region-rail border-border/60 bg-card/40 flex h-full w-12 shrink-0 flex-col border-l">
      <div className="border-border/60 flex h-10 shrink-0 items-center justify-center border-b">
        {siderailCollapse === 'icons' && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setContextOpen(!contextOpen)}
                  aria-label={
                    contextOpen
                      ? 'Collapse context panel'
                      : 'Expand context panel'
                  }
                  aria-pressed={contextOpen}
                />
              }
            >
              {contextOpen ? <PanelRightClose /> : <PanelRightOpen />}
            </TooltipTrigger>
            <TooltipContent side="left">
              {contextOpen ? 'Collapse context panel' : 'Expand context panel'}
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      <div className="flex flex-1 flex-col items-center gap-1 py-2">
        {TABS.map(({ id, icon: Icon, label }) => {
          const active = contextOpen && activeContextTab === id;
          return (
            <Tooltip key={id}>
              <TooltipTrigger
                render={
                  <Button
                    variant={active ? 'secondary' : 'ghost'}
                    size="icon-sm"
                    onClick={() => handleClick(id)}
                    aria-label={label}
                    aria-pressed={active}
                    className={cn(active && 'text-foreground')}
                  />
                }
              >
                <Icon className="size-4" />
              </TooltipTrigger>
              <TooltipContent side="left">{label}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      <div className="border-border/60 flex h-6 shrink-0 items-center justify-center border-t">
        <span className="size-1.5 rounded-full bg-emerald-500/70" />
      </div>
    </aside>
  );
}
