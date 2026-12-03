'use client';

import { useState } from 'react';

import {
  Blocks,
  FilePlus,
  FolderPlus,
  GitBranch,
  ListCollapse,
  RotateCcw,
  Search,
} from 'lucide-react';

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

import { FileTree, FileTreeFile, FileTreeFolder } from './file-tree';
import { PanelOptionsMenu } from './panel-options-menu';

interface ExplorerPanelProps {
  activeTab?: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function ExplorerPanel({ activeTab = 'explorer' }: ExplorerPanelProps) {
  const [selectedPath, setSelectedPath] = useState<string>('src/app.tsx');
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(
    new Set(['src', 'src/components', 'src/utils']),
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'search':
        return (
          <div className="text-muted-foreground flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-xs">
            <Search className="text-muted-foreground/60 size-5" />
            <p>Search across files</p>
          </div>
        );
      case 'git':
        return (
          <div className="text-muted-foreground flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-xs">
            <GitBranch className="text-muted-foreground/60 size-5" />
            <p>Source control</p>
          </div>
        );
      case 'extensions':
        return (
          <div className="text-muted-foreground flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-xs">
            <Blocks className="text-muted-foreground/60 size-5" />
            <p>Extensions</p>
          </div>
        );
      default:
        return (
          <ContextMenu>
            <ContextMenuTrigger className="flex-1 overflow-auto p-1 outline-none">
              <FileTree
                className="border-none bg-transparent p-0"
                expanded={expandedPaths}
                onExpandedChange={setExpandedPaths}
                onSelect={setSelectedPath}
                selectedPath={selectedPath}
              >
                <FileTreeFolder name="src" path="src">
                  <FileTreeFolder name="components" path="src/components">
                    <FileTreeFile
                      name="button.tsx"
                      path="src/components/button.tsx"
                    />
                    <FileTreeFile
                      name="input.tsx"
                      path="src/components/input.tsx"
                    />
                  </FileTreeFolder>
                  <FileTreeFolder name="utils" path="src/utils">
                    <FileTreeFile
                      name="helpers.ts"
                      path="src/utils/helpers.ts"
                    />
                  </FileTreeFolder>
                  <FileTreeFile name="app.tsx" path="src/app.tsx" />
                </FileTreeFolder>
                <FileTreeFile name="package.json" path="package.json" />
                <FileTreeFile name="README.md" path="README.md" />
              </FileTree>
            </ContextMenuTrigger>
            <ContextMenuContent className="w-48 text-xs">
              <ContextMenuGroup>
                <ContextMenuLabel>Explorer</ContextMenuLabel>
                <ContextMenuItem
                  onClick={() => toast.add({ title: 'New File created' })}
                >
                  New File
                  <ContextMenuShortcut>Ctrl+N</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuItem
                  onClick={() => toast.add({ title: 'New Folder created' })}
                >
                  New Folder
                  <ContextMenuShortcut>Ctrl+Shift+N</ContextMenuShortcut>
                </ContextMenuItem>
              </ContextMenuGroup>
              <ContextMenuSeparator />
              <ContextMenuGroup>
                <ContextMenuItem
                  onClick={() => {
                    navigator.clipboard.writeText(selectedPath);
                    toast.add({
                      title: 'Path copied',
                      description: selectedPath,
                    });
                  }}
                >
                  Copy Path
                  <ContextMenuShortcut>Ctrl+Alt+C</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuItem
                  onClick={() => toast.add({ title: 'File refreshed' })}
                >
                  Reveal in Explorer
                </ContextMenuItem>
              </ContextMenuGroup>
            </ContextMenuContent>
          </ContextMenu>
        );
    }
  };

  return (
    <>
      <div className="border-border/50 bg-muted/20 flex h-8 min-w-0 shrink-0 items-center justify-between gap-2 border-b px-2.5">
        <span className="text-muted-foreground min-w-0 truncate text-xs font-semibold tracking-wider uppercase">
          {activeTab === 'explorer' && 'Explorer'}
          {activeTab === 'search' && 'Search'}
          {activeTab === 'git' && 'Source Control'}
          {activeTab === 'extensions' && 'Extensions'}
        </span>
        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          {activeTab === 'explorer' && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground size-5"
                title="New File"
                onClick={() =>
                  toast.add({
                    title: 'New File',
                    description: 'Enter file name in explorer',
                  })
                }
              >
                <FilePlus className="size-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground size-5"
                title="New Folder"
                onClick={() =>
                  toast.add({
                    title: 'New Folder',
                    description: 'Enter directory name',
                  })
                }
              >
                <FolderPlus className="size-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground size-5"
                title="Refresh Explorer"
                onClick={() =>
                  toast.add({
                    title: 'Explorer refreshed',
                  })
                }
              >
                <RotateCcw className="size-3" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground size-5"
                title="Collapse All Folders"
                onClick={() => setExpandedPaths(new Set())}
              >
                <ListCollapse className="size-3" />
              </Button>
            </>
          )}
          <PanelOptionsMenu className="size-5" />
        </div>
      </div>

      {renderContent()}
    </>
  );
}
