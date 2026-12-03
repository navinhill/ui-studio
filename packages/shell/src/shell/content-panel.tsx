import type { ReactNode } from 'react';

import { cn } from '@navin_hill/ui-studio/utils';

export function ContentPanel({ children }: { children: ReactNode }) {
  return (
    <div
      className={cn(
        'no-scrollbar @container/main min-h-0 flex-1 overflow-y-auto p-4 md:p-6',
        'has-data-[content-padding=false]:p-0 md:has-data-[content-padding=false]:p-0',
      )}
    >
      {children}
    </div>
  );
}
