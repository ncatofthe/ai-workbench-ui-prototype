import type { PreviewViewport } from '../../../view-models/PreviewSessionView';

/**
 * Interaction & UX Systems Remediation R2 — this file used to also own
 * `activeTabId`/`moreExpanded` for the old, now-removed `Workspace`/
 * `WorkspaceTabs` component. Both concepts are gone: WHICH panel is
 * active is now the dock tree's own `TabStackNode.activePanelId` (real
 * dock state, see dock-tree.ts), and "More" (hiding half the Workspace
 * tabs behind a toggle) no longer makes sense once every surface is a
 * real, individually dockable, always-visible-by-default panel — see
 * StudioDockWorkspace.tsx / dock-presets.ts's `defaultCenterZone()`.
 * Preview's viewport preference is the one genuinely independent bit of
 * view state left here — pure cosmetic preference, not tied to dock
 * position, so `GlobalPreviewPanel.tsx` reads/writes it directly via
 * `usePreviewViewport()` below rather than through props (consistent
 * with every other Global* panel wrapper deriving its own context).
 */
const STORAGE_KEY = 'ai-workbench:workspace-view-v1';

function isViewport(value: unknown): value is PreviewViewport {
  return value === 'desktop' || value === 'tablet' || value === 'mobile';
}

export function readPreviewViewport(): PreviewViewport {
  if (typeof window === 'undefined') return 'desktop';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return 'desktop';
    const parsed = JSON.parse(raw) as { previewViewport?: unknown };
    return isViewport(parsed.previewViewport) ? parsed.previewViewport : 'desktop';
  } catch {
    return 'desktop';
  }
}

export function writePreviewViewport(viewport: PreviewViewport): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ previewViewport: viewport }));
  } catch {
    // Storage unavailable (private mode, quota) — view state simply doesn't persist this session.
  }
}
