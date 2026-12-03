'use client';

import { useEffect, useMemo, useState } from 'react';

import { useRouter } from 'next/navigation';

import { useAppManifests } from '@navin_hill/ui-studio-shell/registry/registry-provider';
import { Search } from 'lucide-react';

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@navin_hill/ui-studio/command';
import { Popover, PopoverContent, PopoverTrigger } from '@navin_hill/ui-studio/popover';

import { rebaseWorkspaceUrl, useWorkspaceBasePath } from './base-path';

type SearchItem = {
  id: string;
  group: string;
  label: string;
  url: string;
  newTab?: boolean;
};

function groupBy(items: SearchItem[]) {
  const groups = [...new Set(items.map((item) => item.group))];
  return groups.map((group) => ({
    group,
    items: items.filter((item) => item.group === group),
  }));
}

export function WorkspaceSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const router = useRouter();
  const basePath = useWorkspaceBasePath();
  const manifests = useAppManifests();

  const searchItems = useMemo<SearchItem[]>(
    () =>
      manifests.map((manifest) => ({
        id: manifest.appId,
        group: manifest.group.label ?? 'Other',
        label: manifest.title,
        url: manifest.route,
      })),
    [manifests],
  );

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    if (!value) setQuery('');
  };

  const handleSelect = (item: SearchItem) => {
    handleOpenChange(false);
    const target = rebaseWorkspaceUrl(item.url, basePath);
    if (item.newTab) window.open(target, '_blank', 'noopener,noreferrer');
    else router.push(target);
  };

  const matches = query
    ? searchItems.filter((item) =>
        `${item.group} ${item.label}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      )
    : searchItems;

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="border-border/60 bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground flex h-7 w-64 items-center gap-2 rounded-md border px-2.5 text-xs transition-colors"
          />
        }
      >
        <Search className="size-3.5" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="bg-muted ml-auto inline-flex h-4.5 items-center gap-0.5 rounded border px-1.5 text-[10px] font-medium">
          <span className="text-[10px]">⌘</span>K
        </kbd>
      </PopoverTrigger>

      <PopoverContent
        align="center"
        side="bottom"
        sideOffset={8}
        className="w-[480px] max-w-[calc(100vw-2rem)] p-0"
      >
        <Command>
          <CommandInput
            placeholder="Search workspace…"
            value={query}
            onValueChange={setQuery}
            autoFocus
          />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            {groupBy(matches).map(({ group, items }, index) => (
              <div key={group}>
                {index > 0 && <CommandSeparator />}
                <CommandGroup heading={group}>
                  {items.map((item) => (
                    <CommandItem
                      key={`${group}-${item.id}`}
                      value={`${item.group} ${item.label}`}
                      onSelect={() => handleSelect(item)}
                    >
                      <span className="truncate">{item.label}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </div>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
