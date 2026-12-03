'use client';

import { useMemo, useState } from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { useAppManifests } from '@navin_hill/ui-studio-shell/registry/registry-provider';
import {
  ChevronRight,
  Code2,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

import { Button } from '@navin_hill/ui-studio/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@navin_hill/ui-studio/tooltip';
import { cn } from '@navin_hill/ui-studio/utils';

import { mergeNav, type NavLeaf } from '../lib/navigation/merge-nav';
import { useNavPreferencesStore } from '../stores/nav-preferences-provider';
import { usePreferencesStore } from '../stores/preferences-provider';
import { useWorkstation } from '../stores/workstation-provider';
import { rebaseWorkspaceUrl, useWorkspaceBasePath } from './base-path';
import { SidebarProfile } from './sidebar-profile';

export function NavSidebar() {
  const sidebarOpen = useWorkstation((state) => state.sidebarOpen);
  const setSidebarOpen = useWorkstation((state) => state.setSidebarOpen);
  const pathname = usePathname();
  const basePath = useWorkspaceBasePath();
  const rebase = (url: string) => rebaseWorkspaceUrl(url, basePath);
  const siderailCollapse = usePreferencesStore(
    (state) => state.values.siderail_collapse,
  );
  const navPrefs = useNavPreferencesStore((state) => state);
  const manifests = useAppManifests();

  const { groups } = useMemo(
    () => mergeNav(manifests, navPrefs),
    [
      manifests,
      navPrefs.order,
      navPrefs.groupOrder,
      navPrefs.hidden,
      navPrefs.overrides,
      navPrefs.groupLabels,
    ],
  );

  const [openGroups, setOpenGroups] = useState<Set<number>>(new Set());

  const toggleGroup = (id: number) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Hidden-config rails are revealed only when the header expand toggle opens them.
  if (siderailCollapse === 'hidden' && !sidebarOpen) return null;

  return (
    <aside
      className={cn(
        'ws-region ws-region-nav border-border/60 bg-card/40 flex h-full shrink-0 flex-col border-r transition-[width]',
        sidebarOpen ? 'w-52' : 'w-12',
      )}
    >
      {/* px-2 matches the nav's p-2 so the collapse icon sits on the same
          vertical axis as the rail icons in both open and collapsed states. */}
      <div
        className={cn(
          'border-border/60 flex h-10 shrink-0 items-center border-b px-2',
          sidebarOpen ? 'justify-between' : 'justify-center',
        )}
      >
        {sidebarOpen && (
          <span className="truncate px-1 text-xs font-semibold">
            Studio Admin
          </span>
        )}
        {siderailCollapse === 'icons' && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  aria-label={
                    sidebarOpen ? 'Collapse navigation' : 'Expand navigation'
                  }
                />
              }
            >
              {sidebarOpen ? <PanelLeftClose /> : <PanelLeftOpen />}
            </TooltipTrigger>
            <TooltipContent side="right">
              {sidebarOpen ? 'Collapse navigation' : 'Expand navigation'}
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      <nav className="no-scrollbar flex-1 overflow-y-auto p-2">
        {/* Pinned IDE entry (workspace-only). Rendered separately so it stays
            present regardless of the app registry. */}
        <div className="mb-2">
          <NavLinkLeaf
            item={{
              id: 'ide',
              title: 'IDE',
              url: '/workspace/ide',
              icon: Code2,
            }}
            collapsed={!sidebarOpen}
            active={
              pathname === rebase('/workspace/ide') ||
              pathname === rebase('/workspace')
            }
          />
        </div>
        <div className="bg-border mx-2 mb-2 h-px" />

        {groups.map((group, index) => {
          const open = openGroups.has(group.id);
          return (
            <div key={group.id} className="mb-2">
              {sidebarOpen ? (
                <>
                  {group.label && (
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className="text-muted-foreground hover:text-foreground flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors"
                    >
                      <ChevronRight
                        className={cn(
                          'size-3.5 shrink-0 transition-transform',
                          open && 'rotate-90',
                        )}
                      />
                      <span className="flex-1 truncate text-left">
                        {group.label}
                      </span>
                    </button>
                  )}
                </>
              ) : (
                index > 0 && <div className="bg-border mx-2 mb-2 h-px" />
              )}

              {(!sidebarOpen || open) && (
                <ul className="flex flex-col gap-0.5">
                  {group.items.map((item) => (
                    <NavLinkLeaf
                      key={item.id}
                      item={item}
                      collapsed={!sidebarOpen}
                      active={pathname === rebase(item.url)}
                    />
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-border/60 shrink-0 border-t p-1.5">
        <SidebarProfile collapsed={!sidebarOpen} />
      </div>

      <div className="border-border/60 flex h-6 shrink-0 items-center justify-center border-t">
        <span className="size-1.5 rounded-full bg-emerald-500/70" />
      </div>
    </aside>
  );
}

function NavLinkLeaf({
  item,
  collapsed,
  active,
}: {
  item: NavLeaf;
  collapsed: boolean;
  active: boolean;
}) {
  const basePath = useWorkspaceBasePath();
  const target = rebaseWorkspaceUrl(item.url, basePath);
  const Icon = item.icon;

  const content = (
    <>
      {Icon && <Icon className="size-4 shrink-0" />}
      {!collapsed && (
        <span className="flex-1 truncate text-left">{item.title}</span>
      )}
      {!collapsed && item.badge && (
        <span
          className={cn(
            'rounded px-1 text-[10px] font-medium',
            item.badge === 'new'
              ? 'bg-emerald-500/15 text-emerald-600'
              : 'bg-muted text-muted-foreground',
          )}
        >
          {item.badge === 'new' ? 'NEW' : 'SOON'}
        </span>
      )}
    </>
  );

  return (
    <li>
      <Link
        href={target}
        aria-label={collapsed ? item.title : undefined}
        title={collapsed ? item.title : undefined}
        className={cn(
          'flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors',
          active
            ? 'bg-accent text-accent-foreground'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          collapsed && 'justify-center',
        )}
      >
        {content}
      </Link>
    </li>
  );
}
