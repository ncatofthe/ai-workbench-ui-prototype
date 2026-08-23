import { useEffect, useMemo, useReducer } from 'react';
import type { ReactNode } from 'react';
import type { DockLayoutStateV1, DockLayoutStateV2, DockLayoutStateV2Prior, DockZoneId, DockablePanelId, LayoutNodeId } from '../../../contracts/dock';
import { DockLayoutContext } from './dock-layout-context';
import type { DockLayoutValue } from './dock-layout-context';
import { dockReducer, INITIAL_DOCK_STATE } from './dock-reducer';
import type { DockReducerState } from './dock-reducer';
import { migrateV1ToV3, migrateV2PriorToV3 } from './dock-tree';

const STORAGE_KEY = 'ai-workbench:dock-layout-v1';

function looksLikeV3(value: unknown): value is DockReducerState {
  const v = value as { layout?: { schemaVersion?: unknown; zones?: unknown } } | null;
  return typeof v === 'object' && v !== null && v.layout?.schemaVersion === 3 && typeof v.layout.zones === 'object';
}

function looksLikeV2Prior(value: unknown): value is DockLayoutStateV2Prior {
  const v = value as { schemaVersion?: unknown; zones?: { center?: unknown } } | null;
  return typeof v === 'object' && v !== null && v.schemaVersion === 2 && typeof v.zones === 'object' && v.zones !== null && !('center' in v.zones);
}

function looksLikeV1Layout(value: unknown): value is DockLayoutStateV1 {
  const v = value as { zones?: Record<string, { panels?: unknown }> } | null;
  return typeof v === 'object' && v !== null && typeof v.zones === 'object' && v.zones !== null && Array.isArray(v.zones.left?.panels);
}

/**
 * VIEW STATE ONLY (Gate I §Part I / §N) — panel placement/tree shape,
 * size, collapsed/lock/preset state. Never project truth, agent status,
 * owner decisions, evidence, or any other domain data; nothing here ever
 * touches WorkbenchDataSource.
 *
 * Interaction & UX Systems Remediation §6, extended R2 §6/§16 with a
 * second migration step (v2-prior → v3, adding a real dockable `center`
 * zone — see contracts/dock.ts's header for why v2's center was a defect,
 * not a feature). The storage KEY is unchanged (`ai-workbench:dock-layout-v1`
 * across every schema version so far — renaming it would orphan every
 * existing user's saved layout for no reason); what changed is the
 * PAYLOAD shape, distinguished by its own `layout.schemaVersion` field.
 * Four honest outcomes on read:
 *   1. Already v3 (`schemaVersion === 3`) → used as-is.
 *   2. R1's v2 (`schemaVersion === 2`, no `zones.center` key) →
 *      `migrateV2PriorToV3` adds an empty, real center zone.
 *   3. Real v1 state (a `zones.left.panels` array, no `schemaVersion`) →
 *      `migrateV1ToV3` goes straight to v3 in one step.
 *   4. Anything else (corrupt JSON, a shape from neither version, a
 *      future incompatible schema) → falls back to `INITIAL_DOCK_STATE`
 *      cleanly, never throws, never half-applies.
 * In cases 2 and 3, `zones.center.root` comes out `null` — `StudioDockWorkspace.tsx`
 * seeds it with the real default composition on first render, the same
 * logic a fresh install uses, so a migrated user's Studio surfaces are
 * never actually missing.
 */
function readInitialState(): DockReducerState {
  if (typeof window === 'undefined') return INITIAL_DOCK_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_DOCK_STATE;
    const parsed: unknown = JSON.parse(raw);
    if (looksLikeV3(parsed)) return parsed;

    const maybeLayout = (parsed as { layout?: unknown } | null)?.layout;
    if (looksLikeV2Prior(maybeLayout)) {
      return { layout: migrateV2PriorToV3(maybeLayout), activePresetId: null };
    }
    if (looksLikeV1Layout(maybeLayout)) {
      return { layout: migrateV1ToV3(maybeLayout), activePresetId: null };
    }
    return INITIAL_DOCK_STATE;
  } catch {
    return INITIAL_DOCK_STATE;
  }
}

export function DockLayoutProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(dockReducer, undefined, readInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can legitimately fail (private browsing, quota) — losing
      // the saved layout is not worth surfacing as an error to the user.
    }
  }, [state]);

  const value = useMemo<DockLayoutValue>(
    () => ({
      layout: state.layout,
      activePresetId: state.activePresetId,
      dockPanel: (
        panelId: DockablePanelId,
        toZone: DockZoneId,
        options?: { targetNodeId?: LayoutNodeId; mode?: 'tab' | 'split'; edge?: 'left' | 'right' | 'top' | 'bottom' },
      ) => dispatch({ type: 'DOCK_PANEL', panelId, toZone, targetNodeId: options?.targetNodeId, mode: options?.mode ?? 'tab', edge: options?.edge }),
      reorderTab: (zone: DockZoneId, stackId: LayoutNodeId, panelId: DockablePanelId, toIndex: number) =>
        dispatch({ type: 'REORDER_TAB', zone, stackId, panelId, toIndex }),
      activateTab: (zone: DockZoneId, stackId: LayoutNodeId, panelId: DockablePanelId) => dispatch({ type: 'ACTIVATE_TAB', zone, stackId, panelId }),
      resizeSplitGutter: (zone: DockZoneId, splitId: LayoutNodeId, gutterIndex: number, delta: number) =>
        dispatch({ type: 'RESIZE_SPLIT_GUTTER', zone, splitId, gutterIndex, delta }),
      resizeZone: (zone: DockZoneId, size: number) => dispatch({ type: 'RESIZE_ZONE', zone, size }),
      collapseZone: (zone: DockZoneId) => dispatch({ type: 'COLLAPSE_ZONE', zone }),
      restoreZone: (zone: DockZoneId) => dispatch({ type: 'RESTORE_ZONE', zone }),
      maximizePanel: (panelId: DockablePanelId) => dispatch({ type: 'MAXIMIZE_PANEL', panelId }),
      restoreMaximized: () => dispatch({ type: 'RESTORE_MAXIMIZED' }),
      toggleLock: () => dispatch({ type: 'TOGGLE_LOCK' }),
      resetLayout: () => dispatch({ type: 'RESET_LAYOUT' }),
      applyPreset: (presetId: string) => dispatch({ type: 'APPLY_PRESET', presetId }),
      applyLayoutState: (layout: DockLayoutStateV2) => dispatch({ type: 'APPLY_LAYOUT_STATE', layout }),
      seedCenterIfEmpty: () => dispatch({ type: 'SEED_CENTER_IF_EMPTY' }),
    }),
    [state],
  );

  return <DockLayoutContext.Provider value={value}>{children}</DockLayoutContext.Provider>;
}
