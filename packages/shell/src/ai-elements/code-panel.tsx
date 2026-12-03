'use client';

import { Copy, Eye, FileCode, Split, X } from 'lucide-react';
import type { BundledLanguage } from 'shiki';

import { Button } from '@navin_hill/ui-studio/button';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@navin_hill/ui-studio/context-menu';
import { toast } from '@navin_hill/ui-studio/toast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@navin_hill/ui-studio/tooltip';
import { cn } from '@navin_hill/ui-studio/utils';

import { CodeBlock } from './code-block';
import { PanelOptionsMenu } from './panel-options-menu';

export interface MockFile {
  path: string;
  name: string;
  language: BundledLanguage;
  content: string;
}

function findFileByPath(path: string, files: MockFile[]): MockFile | undefined {
  return files.find((f) => f.path === path);
}

interface CodePanelProps {
  files: MockFile[];
  currentFile: MockFile;
  selectedPath: string;
  setSelectedPath: (path: string) => void;
  openTabs: string[];
  setOpenTabs: (tabs: string[] | ((prev: string[]) => string[])) => void;
  previewOpen?: boolean;
  onTogglePreview?: () => void;
}

export function CodePanel({
  files,
  currentFile,
  selectedPath,
  setSelectedPath,
  openTabs,
  setOpenTabs,
  previewOpen,
  onTogglePreview,
}: CodePanelProps) {
  const handleCloseTab = (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    const filtered = openTabs.filter((t) => t !== path);
    setOpenTabs(filtered);
    if (selectedPath === path && filtered.length > 0) {
      const next = filtered.at(-1);
      if (next) setSelectedPath(next);
    }
  };

  return (
    <>
      <div className="border-border/60 bg-muted/20 flex h-8 min-w-0 shrink-0 items-center justify-between gap-1 border-b px-0">
        <div className="flex h-full min-w-0 flex-1 scrollbar-none items-center overflow-x-auto">
          {openTabs.map((tabPath) => {
            const tabFile = findFileByPath(tabPath, files);
            const fileName = tabFile ? tabFile.name : tabPath;
            const isSelected = selectedPath === tabPath;
            return (
              <div
                key={tabPath}
                onClick={() => setSelectedPath(tabPath)}
                className={cn(
                  'group border-border/40 flex h-full shrink-0 cursor-pointer items-center gap-2 border-r px-3 font-mono text-xs transition-colors select-none',
                  isSelected
                    ? 'bg-background text-foreground border-t-primary/70 border-t-2 font-medium'
                    : 'bg-muted/10 text-muted-foreground hover:bg-muted/30 hover:text-foreground border-t-2 border-t-transparent',
                )}
              >
                <FileCode className="text-muted-foreground group-hover:text-foreground size-3.5" />
                <span className="max-w-35 truncate text-[11px]">
                  {fileName}
                </span>
                <button
                  type="button"
                  onClick={(e) => handleCloseTab(e, tabPath)}
                  className="text-muted-foreground/40 hover:bg-accent hover:text-foreground rounded p-0.5 opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <X className="size-2.5" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-0.5 px-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground size-6"
                  onClick={() => toast.add({ title: 'Split editor created' })}
                />
              }
            >
              <Split className="size-3" />
            </TooltipTrigger>
            <TooltipContent side="bottom">Split Editor</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    'size-6',
                    previewOpen
                      ? 'bg-accent/90 text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                  onClick={onTogglePreview}
                  aria-label={previewOpen ? 'Hide preview' : 'Show preview'}
                  aria-pressed={previewOpen}
                />
              }
            >
              <Eye className="size-3" />
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {previewOpen ? 'Hide Preview' : 'Preview Artifact'}
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground size-6"
                  onClick={() => {
                    navigator.clipboard.writeText(currentFile.content);
                    toast.add({ title: 'Copied code to clipboard' });
                  }}
                />
              }
            >
              <Copy className="size-3" />
            </TooltipTrigger>
            <TooltipContent side="bottom">Copy Code</TooltipContent>
          </Tooltip>
          <PanelOptionsMenu className="size-6" />
        </div>
      </div>

      <ContextMenu>
        <ContextMenuTrigger className="bg-muted/5 flex-1 overflow-auto outline-none">
          <CodeBlock
            className="min-h-full rounded-none border-0"
            code={currentFile.content}
            language={currentFile.language}
            showLineNumbers
          />
        </ContextMenuTrigger>
        <ContextMenuContent className="w-52 text-xs">
          <ContextMenuGroup>
            <ContextMenuLabel>File: {currentFile.name}</ContextMenuLabel>
            <ContextMenuItem
              onClick={() => toast.add({ title: 'New File created' })}
            >
              New File
              <ContextMenuShortcut>Ctrl+N</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem
              onClick={() =>
                toast.add({ title: 'File Saved', description: selectedPath })
              }
            >
              Save
              <ContextMenuShortcut>Ctrl+S</ContextMenuShortcut>
            </ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuLabel>Edit</ContextMenuLabel>
            <ContextMenuItem
              onClick={() => toast.add({ title: 'Undo performed' })}
            >
              Undo
              <ContextMenuShortcut>Ctrl+Z</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem
              onClick={() => toast.add({ title: 'Redo performed' })}
            >
              Redo
              <ContextMenuShortcut>Ctrl+Y</ContextMenuShortcut>
            </ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuItem
              onClick={() => toast.add({ title: 'Cut to clipboard' })}
            >
              Cut
              <ContextMenuShortcut>Ctrl+X</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem
              onClick={() => {
                navigator.clipboard.writeText(currentFile.content);
                toast.add({ title: 'Copied code' });
              }}
            >
              Copy
              <ContextMenuShortcut>Ctrl+C</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem onClick={() => toast.add({ title: 'Pasted' })}>
              Paste
              <ContextMenuShortcut>Ctrl+V</ContextMenuShortcut>
            </ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuItem
              variant="destructive"
              onClick={() =>
                toast.add({
                  title: 'Delete file',
                  description: 'Action requested',
                })
              }
            >
              Delete
              <ContextMenuShortcut>Del</ContextMenuShortcut>
            </ContextMenuItem>
          </ContextMenuGroup>
        </ContextMenuContent>
      </ContextMenu>
    </>
  );
}
