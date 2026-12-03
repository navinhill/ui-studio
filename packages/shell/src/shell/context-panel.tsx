'use client';

import { ExplorerPanel } from '../ai-elements/explorer-panel';
import { useWorkstation } from '../stores/workstation-provider';

export function ContextPanel() {
  const activeContextTab = useWorkstation((state) => state.activeContextTab);

  return <ExplorerPanel activeTab={activeContextTab} />;
}
