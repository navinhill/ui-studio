'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

import { useTheme } from '@navin_hill/ui-studio/store/theme-provider';
import {
  ArrowLeftRight,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Settings,
} from 'lucide-react';
import type { PanelImperativeHandle, PanelSize } from 'react-resizable-panels';

import { Button } from '@navin_hill/ui-studio/button';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@navin_hill/ui-studio/resizable';
import { toast } from '@navin_hill/ui-studio/toast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@navin_hill/ui-studio/tooltip';
import { cn } from '@navin_hill/ui-studio/utils';

import { ChatPanel } from '../ai-elements/chat-panel';
import { PanelOptionsMenu } from '../ai-elements/panel-options-menu';
import { TerminalPanel } from '../ai-elements/terminal-panel';
import { usePreferencesStore } from '../stores/preferences-provider';
import { useWorkstation } from '../stores/workstation-provider';
import type { TerminalDockMode } from '../stores/workstation-store';
import { ContentPanel } from './content-panel';
import { ContextPanel } from './context-panel';
import { ContextRail } from './context-rail';
import { HeaderMenus } from './header-menus';
import {
  LayoutBottomIcon,
  LayoutLeftIcon,
  LayoutRightIcon,
} from './layout-icons';
import { NavSidebar } from './nav-sidebar';
import { WorkspaceSearch } from './search-dialog';
import { SettingsSheet } from './settings-sheet';
import { StatusBar } from './status-bar';

function usePanelToggle(
  open: boolean,
  setOpen: (value: boolean) => void,
  initialSize: number,
) {
  const ref = useRef<PanelImperativeHandle | null>(null);
  const sizeRef = useRef(initialSize);

  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    if (open) {
      if (panel.isCollapsed()) panel.resize(`${sizeRef.current}%`);
    } else if (!panel.isCollapsed()) {
      panel.collapse();
    }
  }, [open]);

  const onResize = (size: PanelSize) => {
    const percentage = size.asPercentage;
    if (percentage > 1) sizeRef.current = percentage;
    const isOpen = percentage > 1;
    if (isOpen !== open) setOpen(isOpen);
  };

  return {
    ref,
    onResize,
    defaultSize: `${open ? sizeRef.current : 0}%`,
  };
}

/**
 * A slot the host fills with its own surface. The shell owns placement, sizing
 * and docking; the host owns what actually runs inside. When a slot is absent
 * the shell falls back to its built-in surface, so the shell stays usable on its
 * own.
 */
export type ShellSlot =
  | ReactNode
  | ((state: {
      isMaximized: boolean;
      onToggleMaximize: () => void;
      onToggleCollapse: () => void;
      dockMode: TerminalDockMode;
      onDockModeChange: (mode: TerminalDockMode) => void;
    }) => ReactNode);

export interface WorkstationShellProps {
  children: ReactNode;
  /** Replaces the terminal panel. Receives the dock/maximize controls to wire. */
  terminalSlot?: ShellSlot;
  /** Replaces the chat panel. */
  chatSlot?: ReactNode;
  /** Replaces the context (explorer) panel. */
  contextSlot?: ReactNode;
}

export function WorkstationShell({
  children,
  terminalSlot,
  chatSlot,
  contextSlot,
}: WorkstationShellProps) {
  const chatPosition = useWorkstation((state) => state.chatPosition);
  const setChatPosition = useWorkstation((state) => state.setChatPosition);
  const terminalDockMode = useWorkstation((state) => state.terminalDockMode);
  const setTerminalDockMode = useWorkstation(
    (state) => state.setTerminalDockMode,
  );
  const chatOpen = useWorkstation((state) => state.chatOpen);
  const setChatOpen = useWorkstation((state) => state.setChatOpen);
  const artifactOpen = useWorkstation((state) => state.artifactOpen);
  const setArtifactOpen = useWorkstation((state) => state.setArtifactOpen);
  const terminalOpen = useWorkstation((state) => state.terminalOpen);
  const setTerminalOpen = useWorkstation((state) => state.setTerminalOpen);
  const contextOpen = useWorkstation((state) => state.contextOpen);
  const setContextOpen = useWorkstation((state) => state.setContextOpen);
  const sidebarOpen = useWorkstation((state) => state.sidebarOpen);
  const setSidebarOpen = useWorkstation((state) => state.setSidebarOpen);
  const siderailCollapse = usePreferencesStore(
    (state) => state.values.siderail_collapse,
  );
  // One settings surface, one open flag: the Layout menu's "Theme generator…"
  // entry and the header gear both drive this.
  const settingsOpen = useTheme((state) => state.customizerOpen);
  const setSettingsOpen = useTheme((state) => state.setCustomizerOpen);

  // Panel toggles follow the slots: "left" controls whichever panel sits on the
  // left (chat or content depending on chatPosition), "right" the other.
  const leftOpen = chatPosition === 'left' ? chatOpen : artifactOpen;
  const rightOpen = chatPosition === 'left' ? artifactOpen : chatOpen;
  const setLeftOpen = chatPosition === 'left' ? setChatOpen : setArtifactOpen;
  const setRightOpen = chatPosition === 'left' ? setArtifactOpen : setChatOpen;

  const chatPanel = usePanelToggle(chatOpen, setChatOpen, 30);
  const artifactPanel = usePanelToggle(artifactOpen, setArtifactOpen, 62);
  const contextPanel = usePanelToggle(contextOpen, setContextOpen, 15);

  const [activeTerminalTab, setActiveTerminalTab] = useState('terminal');
  const [isTerminalMaximized, setIsTerminalMaximized] = useState(false);

  const dockState = {
    isMaximized: isTerminalMaximized,
    onToggleMaximize: () => setIsTerminalMaximized((value) => !value),
    onToggleCollapse: () => setTerminalOpen(false),
    dockMode: terminalDockMode,
    onDockModeChange: setTerminalDockMode,
  };

  const terminal =
    typeof terminalSlot === 'function' ? (
      terminalSlot(dockState)
    ) : terminalSlot ? (
      terminalSlot
    ) : (
      <TerminalPanel
        activeTab={activeTerminalTab}
        onTabChange={setActiveTerminalTab}
        {...dockState}
        onClear={() => toast.add({ title: 'Terminal cleared' })}
      />
    );

  const renderMainArea = () => {
    const withTerminalDock = (body: ReactNode, docked: boolean) => {
      if (!(docked && terminalOpen)) return body;
      const bodyCollapsed =
        terminalDockMode === 'chat' ? !chatOpen : !artifactOpen;
      return (
        <ResizablePanelGroup
          orientation="vertical"
          className={cn(
            'ws-split h-full w-full',
            bodyCollapsed && 'ws-split-tight',
          )}
        >
          <ResizablePanel
            defaultSize="68%"
            minSize="20%"
            className="flex min-h-0 flex-col"
          >
            {body}
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel
            defaultSize="32%"
            minSize="10%"
            className="ws-region ws-region-terminal border-border/60 flex min-h-0 flex-col border-t"
          >
            {terminal}
          </ResizablePanel>
        </ResizablePanelGroup>
      );
    };

    const chatColumn = (
      <ResizablePanel
        id="chat"
        panelRef={chatPanel.ref}
        collapsible
        collapsedSize="0%"
        minSize="30%"
        defaultSize={chatPanel.defaultSize}
        onResize={chatPanel.onResize}
        className={cn(
          'ws-region ws-region-chat bg-card/10 flex min-h-0 min-w-0 flex-col overflow-hidden',
          !chatOpen && 'ws-collapsed',
        )}
      >
        {withTerminalDock(chatSlot ?? <ChatPanel />, terminalDockMode === 'chat')}
      </ResizablePanel>
    );

    const contentColumn = (
      <ResizablePanel
        id="artifact"
        panelRef={artifactPanel.ref}
        collapsible
        collapsedSize="0%"
        minSize="20%"
        defaultSize={artifactPanel.defaultSize}
        onResize={artifactPanel.onResize}
        className={cn(
          'ws-region ws-region-content bg-background flex min-h-0 min-w-0 flex-col overflow-hidden',
          !artifactOpen && 'ws-collapsed',
        )}
      >
        {withTerminalDock(
          <ContentPanel>{children}</ContentPanel>,
          terminalDockMode === 'artifact',
        )}
      </ResizablePanel>
    );

    const horizontal = (
      <ResizablePanelGroup
        orientation="horizontal"
        className={cn(
          'ws-split h-full w-full',
          !(chatOpen && artifactOpen) && 'ws-split-tight',
        )}
        key={chatPosition}
      >
        {chatPosition === 'left' && chatColumn}
        {chatPosition === 'left' && <ResizableHandle withHandle />}
        {contentColumn}
        {chatPosition === 'right' && <ResizableHandle withHandle />}
        {chatPosition === 'right' && chatColumn}
      </ResizablePanelGroup>
    );

    if (terminalDockMode === 'both' && terminalOpen) {
      return (
        <ResizablePanelGroup
          orientation="vertical"
          className={cn(
            'ws-split h-full w-full',
            !(chatOpen || artifactOpen) && 'ws-split-tight',
          )}
        >
          <ResizablePanel
            defaultSize="68%"
            minSize="20%"
            className="flex min-h-0 flex-col"
          >
            {horizontal}
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel
            defaultSize="32%"
            minSize="10%"
            className="ws-region ws-region-terminal border-border/60 flex min-h-0 flex-col border-t"
          >
            {terminal}
          </ResizablePanel>
        </ResizablePanelGroup>
      );
    }

    return horizontal;
  };

  return (
    <div
      data-test="workspace-shell"
      className="ws-shell bg-background flex h-screen flex-col overflow-hidden"
    >
      <div className="ws-top flex min-h-0 min-w-0 flex-1">
        <NavSidebar />

        <div className="ws-column flex min-w-0 flex-1 flex-col">
          <header className="ws-region ws-region-header border-border/60 bg-card/40 grid h-10 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 border-b px-2">
            <div className="flex items-center gap-0.5">
              {siderailCollapse === 'hidden' && (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        aria-label={
                          sidebarOpen
                            ? 'Collapse navigation'
                            : 'Expand navigation'
                        }
                        aria-pressed={sidebarOpen}
                      />
                    }
                  >
                    {sidebarOpen ? <PanelLeftClose /> : <PanelLeftOpen />}
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {sidebarOpen ? 'Collapse navigation' : 'Expand navigation'}
                  </TooltipContent>
                </Tooltip>
              )}

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant={leftOpen ? 'secondary' : 'ghost'}
                      size="icon-sm"
                      onClick={() => setLeftOpen(!leftOpen)}
                      aria-label="Toggle left panel"
                      aria-pressed={leftOpen}
                    />
                  }
                >
                  <LayoutLeftIcon title="Left panel" active={leftOpen} />
                </TooltipTrigger>
                <TooltipContent side="bottom">Left panel</TooltipContent>
              </Tooltip>

              <HeaderMenus />
            </div>

            <WorkspaceSearch />

            <div className="flex shrink-0 items-center gap-0.5 justify-self-end">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() =>
                        setChatPosition(
                          chatPosition === 'left' ? 'right' : 'left',
                        )
                      }
                      aria-label="Swap chat and content"
                    />
                  }
                >
                  <ArrowLeftRight />
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  Swap chat & content
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant={rightOpen ? 'secondary' : 'ghost'}
                      size="icon-sm"
                      onClick={() => setRightOpen(!rightOpen)}
                      aria-label="Toggle right panel"
                      aria-pressed={rightOpen}
                    />
                  }
                >
                  <LayoutRightIcon title="Right panel" active={rightOpen} />
                </TooltipTrigger>
                <TooltipContent side="bottom">Right panel</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant={terminalOpen ? 'secondary' : 'ghost'}
                      size="icon-sm"
                      onClick={() => setTerminalOpen(!terminalOpen)}
                      aria-label="Toggle terminal"
                      aria-pressed={terminalOpen}
                    />
                  }
                >
                  <LayoutBottomIcon title="Terminal" active={terminalOpen} />
                </TooltipTrigger>
                <TooltipContent side="bottom">Terminal</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant={settingsOpen ? 'secondary' : 'ghost'}
                      size="icon-sm"
                      onClick={() => setSettingsOpen(!settingsOpen)}
                      aria-label="Open Studio settings"
                      aria-pressed={settingsOpen}
                    />
                  }
                >
                  <Settings />
                </TooltipTrigger>
                <TooltipContent side="bottom">Studio settings</TooltipContent>
              </Tooltip>

              <PanelOptionsMenu className="size-6" />

              {siderailCollapse === 'hidden' && (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant={contextOpen ? 'secondary' : 'ghost'}
                        size="icon-sm"
                        onClick={() => setContextOpen(!contextOpen)}
                        aria-label={
                          contextOpen
                            ? 'Close context panel'
                            : 'Open context panel'
                        }
                        aria-pressed={contextOpen}
                      />
                    }
                  >
                    {contextOpen ? <PanelRightClose /> : <PanelRightOpen />}
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {contextOpen ? 'Close context panel' : 'Open context panel'}
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          </header>

          <div className="ws-main flex min-h-0 flex-1">
            <ResizablePanelGroup
              orientation="horizontal"
              className={cn(
                'ws-split min-w-0 flex-1',
                !contextOpen && 'ws-split-tight',
              )}
            >
              <ResizablePanel
                defaultSize={contextOpen ? '78%' : '100%'}
                minSize="30%"
                className="flex min-h-0 min-w-0 flex-col overflow-hidden"
              >
                {renderMainArea()}
              </ResizablePanel>

              <ResizableHandle withHandle />

              <ResizablePanel
                id="context"
                panelRef={contextPanel.ref}
                collapsible
                collapsedSize="0%"
                minSize="15%"
                maxSize="40%"
                defaultSize={contextPanel.defaultSize}
                onResize={contextPanel.onResize}
                className={cn(
                  'ws-region ws-region-context border-border/60 bg-card/30 flex min-h-0 min-w-0 flex-col overflow-hidden border-l',
                  !contextOpen && 'ws-collapsed',
                )}
              >
                {contextSlot ?? <ContextPanel />}
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
        </div>

        <ContextRail />
      </div>

      <StatusBar />

      <SettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
