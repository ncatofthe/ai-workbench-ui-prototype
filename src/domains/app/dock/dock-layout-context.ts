import { createContext } from 'react';
import type { DockLayoutStateV2, DockZoneId, DockablePanelId, LayoutNodeId } from '../../../contracts/dock';

export interface DockLayoutValue {
  readonly layout: DockLayoutStateV2;
  /** The preset currently applied, or `null` once the user has made any manual change — the "custom/current layout" concept (Part I). */
  readonly activePresetId: string | null;
  readonly dockPanel: (
    panelId: DockablePanelId,
    toZone: DockZoneId,
    options?: { targetNodeId?: LayoutNodeId; mode?: 'tab' | 'split'; edge?: 'left' | 'right' | 'top' | 'bottom' },
  ) => void;
  readonly reorderTab: (zone: DockZoneId, stackId: LayoutNodeId, panelId: DockablePanelId, toIndex: number) => void;
  readonly activateTab: (zone: DockZoneId, stackId: LayoutNodeId, panelId: DockablePanelId) => void;
  readonly resizeSplitGutter: (zone: DockZoneId, splitId: LayoutNodeId, gutterIndex: number, delta: number) => void;
  readonly resizeZone: (zone: DockZoneId, size: number) => void;
  readonly collapseZone: (zone: DockZoneId) => void;
  readonly restoreZone: (zone: DockZoneId) => void;
  readonly maximizePanel: (panelId: DockablePanelId) => void;
  readonly restoreMaximized: () => void;
  readonly toggleLock: () => void;
  readonly resetLayout: () => void;
  readonly applyPreset: (presetId: string) => void;
  /** Applies a full saved `DockLayoutStateV2` snapshot verbatim — see dock-reducer.ts's APPLY_LAYOUT_STATE. */
  readonly applyLayoutState: (layout: DockLayoutStateV2) => void;
  /** Idempotent hydration correction for a migrated/emptied center zone — see dock-reducer.ts's SEED_CENTER_IF_EMPTY and StudioDockWorkspace.tsx. */
  readonly seedCenterIfEmpty: () => void;
}

export const DockLayoutContext = createContext<DockLayoutValue | null>(null);
