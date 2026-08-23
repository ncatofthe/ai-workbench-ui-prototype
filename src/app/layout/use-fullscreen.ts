import { useCallback, useEffect, useState } from 'react';

/**
 * Real browser Fullscreen API (Interaction & UX Systems Remediation §9)
 * — deliberately a SEPARATE concept from DockManager's panel/workspace
 * "На весь экран" (`maximizePanel`/`restoreMaximized` in
 * use-dock-layout.ts), which only rearranges DockManager's own layout
 * tree and never touches browser chrome. This hook touches nothing in
 * the dock/preferences state at all — no layout is saved or restored
 * here, because the browser itself already restores the exact prior
 * page state on exit (nothing to lose). `document.fullscreenElement` is
 * the single source of truth (not local component state alone), so an
 * Esc-triggered exit the user didn't click a button for is still
 * reflected correctly.
 */
export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(() => typeof document !== 'undefined' && document.fullscreenElement !== null);

  useEffect(() => {
    function handleChange() {
      setIsFullscreen(document.fullscreenElement !== null);
    }
    document.addEventListener('fullscreenchange', handleChange);
    return () => document.removeEventListener('fullscreenchange', handleChange);
  }, []);

  const toggle = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void document.documentElement.requestFullscreen().catch(() => {
        // Fullscreen can legitimately be refused (no user gesture, iframe
        // sandbox, browser policy) — nothing to recover here, the toggle
        // just silently stays off, matching the real DOM state.
      });
    }
  }, []);

  const supported = typeof document !== 'undefined' && document.fullscreenEnabled;

  return { isFullscreen, toggle, supported };
}
