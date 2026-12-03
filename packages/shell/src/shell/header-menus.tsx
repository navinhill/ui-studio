'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@navin_hill/ui-studio/dropdown-menu';
import { toast } from '@navin_hill/ui-studio/toast';

import { LayoutMenu } from './layout-menu';

const FILE_ITEMS = ['New File', 'New Folder', 'Save', 'Save All'];
const EDIT_ITEMS = ['Undo', 'Redo', 'Cut', 'Copy', 'Paste'];
const HELP_ITEMS = ['Documentation', 'Keyboard Shortcuts', 'About'];

function MenuDropdown({ label, items }: { label: string; items: string[] }) {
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
        {label}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44 text-xs">
        {items.map((item) => (
          <DropdownMenuItem
            key={item}
            onClick={() => toast.add({ title: item })}
          >
            {item}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function HeaderMenus() {
  return (
    <div className="flex items-center gap-0.5">
      <MenuDropdown label="File" items={FILE_ITEMS} />
      <MenuDropdown label="Edit" items={EDIT_ITEMS} />
      <LayoutMenu />
      <MenuDropdown label="Help" items={HELP_ITEMS} />
    </div>
  );
}
