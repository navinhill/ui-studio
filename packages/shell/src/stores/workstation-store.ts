import { createStore } from 'zustand/vanilla';

import { setValueToCookie } from '../server/server-actions';

export type ChatPosition = 'left' | 'right';
export type TerminalDockMode = 'artifact' | 'chat' | 'both';
export type ContextTab = 'explorer' | 'search' | 'extensions';

export type WorkstationInitialValues = Partial<{
  chatPosition: ChatPosition;
  terminalDockMode: TerminalDockMode;
  sidebarOpen: boolean;
  chatOpen: boolean;
  artifactOpen: boolean;
  terminalOpen: boolean;
  contextOpen: boolean;
  activeContextTab: ContextTab;
}>;

export type WorkstationState = {
  chatPosition: ChatPosition;
  terminalDockMode: TerminalDockMode;
  sidebarOpen: boolean;
  chatOpen: boolean;
  artifactOpen: boolean;
  terminalOpen: boolean;
  contextOpen: boolean;
  activeContextTab: ContextTab;
  setChatPosition: (position: ChatPosition) => void;
  setTerminalDockMode: (mode: TerminalDockMode) => void;
  setSidebarOpen: (open: boolean) => void;
  setChatOpen: (open: boolean) => void;
  setArtifactOpen: (open: boolean) => void;
  setTerminalOpen: (open: boolean) => void;
  setContextOpen: (open: boolean) => void;
  setActiveContextTab: (tab: ContextTab) => void;
};

const DEFAULTS = {
  chatPosition: 'left' as ChatPosition,
  terminalDockMode: 'artifact' as TerminalDockMode,
  sidebarOpen: false,
  chatOpen: true,
  artifactOpen: true,
  terminalOpen: false,
  contextOpen: false,
  activeContextTab: 'explorer' as ContextTab,
};

export const createWorkstationStore = (
  initialValues: WorkstationInitialValues = {},
) => {
  return createStore<WorkstationState>()((set) => ({
    ...DEFAULTS,
    ...initialValues,

    setChatPosition: (chatPosition) => {
      set({ chatPosition });
      void setValueToCookie('workspace_chat_position', chatPosition);
    },

    setTerminalDockMode: (terminalDockMode) => {
      set({ terminalDockMode });
      void setValueToCookie('workspace_terminal_dock_mode', terminalDockMode);
    },

    setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    setChatOpen: (chatOpen) => set({ chatOpen }),
    setArtifactOpen: (artifactOpen) => set({ artifactOpen }),
    setTerminalOpen: (terminalOpen) => set({ terminalOpen }),
    setContextOpen: (contextOpen) => set({ contextOpen }),
    setActiveContextTab: (activeContextTab) => set({ activeContextTab }),
  }));
};
