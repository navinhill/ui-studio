'use client';

import { useEffect } from 'react';

/**
 * Mirrors theme attributes from the parent window onto this document when the
 * page is embedded in an iframe (same-origin), so embedded apps (chat, mail)
 * follow the host's dark/light/preset changes in real time instead of waiting
 * for a reload. No-op when not in an iframe.
 */
const SYNC_ATTRIBUTES = ['data-theme-mode', 'data-siderail-collapse'] as const;

export function ThemeSync() {
  useEffect(() => {
    if (window.self === window.top) return;

    const root = document.documentElement;
    const parentRoot = window.parent.document.documentElement;

    const sync = () => {
      for (const attribute of SYNC_ATTRIBUTES) {
        const value = parentRoot.getAttribute(attribute);
        if (value) root.setAttribute(attribute, value);
        else root.removeAttribute(attribute);
      }
      const isDark = parentRoot.classList.contains('dark');
      root.classList.toggle('dark', isDark);
      root.style.colorScheme = isDark ? 'dark' : 'light';
    };

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(parentRoot, {
      attributes: true,
      attributeFilter: ['class', ...SYNC_ATTRIBUTES],
    });
    return () => observer.disconnect();
  }, []);

  return null;
}
