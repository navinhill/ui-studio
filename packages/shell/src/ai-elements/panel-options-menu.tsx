'use client';

import {
  Copy,
  MoreVertical,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';

import { Button } from '@navin_hill/ui-studio/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@navin_hill/ui-studio/dropdown-menu';
import { toast } from '@navin_hill/ui-studio/toast';
import { cn } from '@navin_hill/ui-studio/utils';

interface PanelOptionsMenuProps {
  className?: string;
  align?: 'start' | 'center' | 'end';
  onClose?: () => void;
}

export function PanelOptionsMenu({
  className,
  align = 'end',
  onClose,
}: PanelOptionsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              'text-muted-foreground hover:text-foreground hover:bg-accent/60 size-6 cursor-pointer rounded p-0 transition-colors',
              className,
            )}
            title="Panel Options"
          >
            <MoreVertical className="size-3.5" />
          </Button>
        }
      />
      <DropdownMenuContent align={align} className="w-48 text-xs">
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() =>
              toast.add({
                title: 'New Action Created',
                description: 'Action performed from panel menu',
              })
            }
          >
            <Plus className="text-muted-foreground mr-2 size-3.5" />
            New Action
            <DropdownMenuShortcut>Ctrl+N</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              toast.add({
                title: 'Copied to Clipboard',
                description: 'Panel content reference copied',
              });
            }}
          >
            <Copy className="text-muted-foreground mr-2 size-3.5" />
            Copy View
            <DropdownMenuShortcut>Ctrl+C</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              toast.add({
                title: 'Panel Refreshed',
                description: 'View synchronized',
              })
            }
          >
            <RotateCcw className="text-muted-foreground mr-2 size-3.5" />
            Refresh
            <DropdownMenuShortcut>Ctrl+R</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              toast.add({
                title: 'View Options Opened',
                description: 'Configuring panel display',
              })
            }
          >
            <SlidersHorizontal className="text-muted-foreground mr-2 size-3.5" />
            View Options
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => {
              if (onClose) {
                onClose();
              } else {
                toast.add({
                  title: 'Clear / Reset',
                  description: 'Panel state reset',
                });
              }
            }}
          >
            <Trash2 className="mr-2 size-3.5" />
            Clear
            <DropdownMenuShortcut>Del</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
