'use client';

import { useEffect } from 'react';

/**
 * Locks the document body scroll while the workspace is mounted. The
 * workstation owns its own scrolling (each panel scrolls internally), so the
 * page itself must never scroll.
 */
export function BodyScrollLock() {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return null;
}
