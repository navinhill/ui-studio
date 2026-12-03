'use client';

import Link from 'next/link';

import { useTheme } from '@navin_hill/ui-studio/store/theme-provider';
import type { ThemeMode } from '@navin_hill/ui-studio/store/theme-store';
import {
  LogIn,
  LogOut,
  MessageSquare,
  Monitor,
  Moon,
  Settings,
  Sun,
  UserPlus,
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@navin_hill/ui-studio/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@navin_hill/ui-studio/dropdown-menu';
import { getInitials } from '@navin_hill/ui-studio/utils';

export type ShellUser = {
  name: string;
  email: string;
  avatar: string;
  role: string;
};

// Placeholder identity until the app injects the authenticated user.
// No default avatar: the package cannot know which assets the host app ships,
// so an empty src falls through to the initials fallback.
const DEFAULT_USER: ShellUser = {
  name: 'Navin Hill',
  email: 'hello@navinhill.com',
  avatar: '',
  role: 'administrator',
};

const THEME_CYCLE = ['light', 'dark', 'system'] as const;
const THEME_LABELS = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
} as const;

export function SidebarProfile({
  collapsed,
  user = DEFAULT_USER,
}: {
  collapsed: boolean;
  user?: ShellUser;
}) {
  const rootUser = user;
  const themeMode = useTheme((s) => s.mode);
  const setThemeMode = useTheme((s) => s.setMode);

  const cycleTheme = () => {
    const next =
      THEME_CYCLE[(THEME_CYCLE.indexOf(themeMode) + 1) % THEME_CYCLE.length];
    setThemeMode(next as ThemeMode);
  };

  const ThemeIcon =
    themeMode === 'dark' ? Moon : themeMode === 'light' ? Sun : Monitor;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className="hover:bg-muted/60 flex w-full items-center gap-2 rounded-md px-1.5 py-1.5 text-left transition-colors"
          >
            <Avatar className="size-7 shrink-0 rounded-lg">
              <AvatarImage
                src={rootUser.avatar || undefined}
                alt={rootUser.name}
              />
              <AvatarFallback>{getInitials(rootUser.name)}</AvatarFallback>
            </Avatar>
            {!collapsed && (
              <span className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate text-xs font-semibold">
                  {rootUser.name}
                </span>
                <span className="text-muted-foreground truncate text-[10px] capitalize">
                  {rootUser.role}
                </span>
              </span>
            )}
          </button>
        }
      />
      <DropdownMenuContent
        align="start"
        side="top"
        sideOffset={8}
        className="w-56 text-xs"
      >
        <div className="flex items-center gap-2 px-2 py-1.5">
          <Avatar className="size-8 rounded-lg">
            <AvatarImage
              src={rootUser.avatar || undefined}
              alt={rootUser.name}
            />
            <AvatarFallback>{getInitials(rootUser.name)}</AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 leading-tight">
            <span className="truncate font-semibold">{rootUser.name}</span>
            <span className="text-muted-foreground truncate text-[10px]">
              {rootUser.email}
            </span>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Settings className="text-muted-foreground mr-2 size-3.5" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={cycleTheme}>
          <ThemeIcon className="text-muted-foreground mr-2 size-3.5" />
          Theme: {THEME_LABELS[themeMode]}
        </DropdownMenuItem>
        <DropdownMenuItem>
          <MessageSquare className="text-muted-foreground mr-2 size-3.5" />
          Feedback
        </DropdownMenuItem>
        <DropdownMenuItem
          render={<Link href="/auth/v2/login" target="_blank" />}
        >
          <LogIn className="text-muted-foreground mr-2 size-3.5" />
          Auth Login v2
        </DropdownMenuItem>
        <DropdownMenuItem
          render={<Link href="/auth/v2/register" target="_blank" />}
        >
          <UserPlus className="text-muted-foreground mr-2 size-3.5" />
          Register v2
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <LogOut className="mr-2 size-3.5" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
