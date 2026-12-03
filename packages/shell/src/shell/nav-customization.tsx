'use client';

import { useMemo } from 'react';

import { arrayMove } from '@dnd-kit/helpers';
import { DragDropProvider } from '@dnd-kit/react';
import { useSortable } from '@dnd-kit/react/sortable';
import { useAppManifests } from '@navin_hill/ui-studio-shell/registry/registry-provider';
import {
  CircleDashed,
  Eye,
  EyeOff,
  GripVertical,
  RotateCcw,
} from 'lucide-react';

import { Button } from '@navin_hill/ui-studio/button';
import { Input } from '@navin_hill/ui-studio/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@navin_hill/ui-studio/select';
import { cn } from '@navin_hill/ui-studio/utils';

import {
  NAV_ICONS,
  NAV_ICON_NAMES,
  resolveNavIcon,
} from '../lib/navigation/nav-icons';
import { useNavPreferencesStore } from '../stores/nav-preferences-provider';

type Row = {
  id: string;
  title: string;
  iconKey: string | undefined;
  /** Catalog icon key the item falls back to when no override is set. */
  defaultIcon: string | undefined;
  groupId: number;
  group: string;
};

function SortableRow({
  row,
  index,
  hidden,
  onRename,
  onIconChange,
  onToggleHidden,
}: {
  row: Row;
  index: number;
  hidden: boolean;
  onRename: (title: string) => void;
  onIconChange: (icon: string) => void;
  onToggleHidden: () => void;
}) {
  const { ref, handleRef, isDragging } = useSortable({ id: row.id, index });
  const CurrentIcon = resolveNavIcon(row.iconKey ?? row.defaultIcon);

  return (
    <div
      ref={ref}
      className={cn(
        // Grid, not flex: the fixed columns stay fixed and the two flexible
        // ones share what remains, so nothing overflows the sheet at any size.
        'grid grid-cols-[auto_minmax(0,1fr)_minmax(0,9rem)_auto] items-center gap-1.5 rounded-md border border-transparent px-1 py-0.5',
        isDragging && 'z-10 opacity-60',
        hidden && 'opacity-40',
      )}
    >
      <button
        ref={handleRef}
        type="button"
        className="text-muted-foreground/60 cursor-grab rounded p-1 active:cursor-grabbing"
        aria-label={`Reorder ${row.title}`}
        tabIndex={-1}
      >
        <GripVertical className="size-4" />
      </button>
      <Input
        value={row.title}
        onChange={(e) => onRename(e.target.value)}
        className="h-7 w-full min-w-0"
        aria-label={`Rename ${row.title}`}
      />
      <Select
        value={row.iconKey ?? ''}
        onValueChange={(icon) => onIconChange(icon ?? '')}
      >
        <SelectTrigger
          size="sm"
          className="w-full min-w-0"
          aria-label={`Icon for ${row.title}`}
        >
          <SelectValue>
            <span className="flex min-w-0 items-center gap-1.5">
              {CurrentIcon ? (
                <CurrentIcon className="size-3.5 shrink-0" />
              ) : (
                <CircleDashed className="text-muted-foreground size-3.5 shrink-0" />
              )}
              <span className="truncate text-xs">
                {row.iconKey ?? 'Default'}
              </span>
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="max-h-64">
          <SelectItem value="">
            <CircleDashed className="size-3.5" />
            Default
          </SelectItem>
          {NAV_ICON_NAMES.map((name) => {
            const Icon = NAV_ICONS[name]!;
            return (
              <SelectItem key={name} value={name}>
                <Icon className="size-3.5" />
                {name}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={onToggleHidden}
        aria-label={hidden ? `Show ${row.title}` : `Hide ${row.title}`}
      >
        {hidden ? (
          <EyeOff className="size-3.5" />
        ) : (
          <Eye className="size-3.5" />
        )}
      </Button>
    </div>
  );
}

export function NavCustomization() {
  const prefs = useNavPreferencesStore((s) => s);
  const manifests = useAppManifests();

  // Every manifest gets a row — hidden ones stay listed (dimmed) so the eye
  // toggle can bring them back, which mergeNav's filtered view can't do.
  // Display order mirrors mergeNav's two keys (groups by prefs.groupOrder with
  // catalog fallback, items within a group by their prefs.order rank) so this
  // list can never disagree with the sidebar it edits; JS sort is stable, so
  // unlisted keys tie-break into catalog order exactly like mergeNav.
  const orderedRows = useMemo<Row[]>(() => {
    const rows: Row[] = manifests.map((m) => ({
      id: m.appId,
      title: prefs.overrides[m.appId]?.title ?? m.title,
      iconKey: prefs.overrides[m.appId]?.icon,
      defaultIcon: m.icon,
      groupId: m.group.id,
      group: prefs.groupLabels[String(m.group.id)] ?? m.group.label ?? '',
    }));
    const groupKeys = prefs.groupOrder.map(String);
    const rank = (list: string[], value: string) => {
      const i = list.indexOf(value);
      return i === -1 ? Number.MAX_SAFE_INTEGER : i;
    };
    return [...rows].sort(
      (a, b) =>
        rank(groupKeys, String(a.groupId)) -
          rank(groupKeys, String(b.groupId)) ||
        rank(prefs.order, a.id) - rank(prefs.order, b.id),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    manifests,
    prefs.overrides,
    prefs.order,
    prefs.groupOrder,
    prefs.groupLabels,
  ]);

  return (
    <div className="flex flex-col gap-2">
      <DragDropProvider
        onDragEnd={(event) => {
          if (event.canceled) return;
          const { source, target } = event.operation;
          if (source?.id && target?.id && source.id !== target.id) {
            const from = orderedRows.findIndex((r) => r.id === source.id);
            const to = orderedRows.findIndex((r) => r.id === target.id);
            if (from !== -1 && to !== -1) {
              const next = arrayMove(
                orderedRows.map((r) => r.id),
                from,
                to,
              );
              prefs.setOrder(next);
            }
          }
        }}
      >
        <div className="flex flex-col gap-0.5">
          {orderedRows.map((row, index) => {
            const previous = orderedRows[index - 1];
            return (
              <div key={row.id} className="flex flex-col">
                {row.group && row.group !== previous?.group && (
                  <span className="text-muted-foreground px-1 pt-3 pb-0.5 text-xs font-medium">
                    {row.group}
                  </span>
                )}
                <SortableRow
                  row={row}
                  index={index}
                  hidden={prefs.hidden.includes(row.id)}
                  onRename={(title) => prefs.renameItem(row.id, title)}
                  onIconChange={(icon) =>
                    prefs.setIcon(row.id, icon || undefined)
                  }
                  onToggleHidden={() => prefs.toggleHidden(row.id)}
                />
              </div>
            );
          })}
        </div>
      </DragDropProvider>

      <div className="flex justify-end border-t pt-2">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={prefs.reset}
          aria-label="Reset navigation to defaults"
        >
          <RotateCcw className="size-4" />
        </Button>
      </div>
    </div>
  );
}
