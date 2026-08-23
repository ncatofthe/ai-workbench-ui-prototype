import type { DockLayoutStateV2, DockZoneId, DockZoneStateV2, DockablePanelId, LayoutNodeId } from '../../../contracts/dock';
import { defaultCenterZone, findLayoutPreset, LAYOUT_PRESET_STUDIO } from './dock-presets';
import { activateTab, collectPanelIds, findNode, insertAsSplit, insertAsTab, removePanel, reorderTab, resizeSplitGutter } from './dock-tree';

export type DockAction =
  /**
   * The one real "drag a panel somewhere" action. `targetNodeId`
   * addresses either a TabStackNode (join it as a tab, `mode: 'tab'`) or
   * any node (wrap it with a new split, `mode: 'split'` + `edge`).
   * Omitting `targetNodeId` means "drop directly into an EMPTY zone" —
   * invalid against a non-empty zone, silently ignored (§5G "invalid
   * drops clearly ignored, no corrupted tree").
   */
  | { type: 'DOCK_PANEL'; panelId: DockablePanelId; toZone: DockZoneId; targetNodeId?: LayoutNodeId; mode: 'tab' | 'split'; edge?: 'left' | 'right' | 'top' | 'bottom' }
  | { type: 'REORDER_TAB'; zone: DockZoneId; stackId: LayoutNodeId; panelId: DockablePanelId; toIndex: number }
  | { type: 'ACTIVATE_TAB'; zone: DockZoneId; stackId: LayoutNodeId; panelId: DockablePanelId }
  | { type: 'RESIZE_SPLIT_GUTTER'; zone: DockZoneId; splitId: LayoutNodeId; gutterIndex: number; delta: number }
  | { type: 'RESIZE_ZONE'; zone: DockZoneId; size: number }
  | { type: 'COLLAPSE_ZONE'; zone: DockZoneId }
  | { type: 'RESTORE_ZONE'; zone: DockZoneId }
  | { type: 'MAXIMIZE_PANEL'; panelId: DockablePanelId }
  | { type: 'RESTORE_MAXIMIZED' }
  | { type: 'TOGGLE_LOCK' }
  | { type: 'RESET_LAYOUT' }
  | { type: 'APPLY_PRESET'; presetId: string }
  | { type: 'APPLY_LAYOUT_STATE'; layout: DockLayoutStateV2 }
  | { type: 'SEED_CENTER_IF_EMPTY' };

export interface DockReducerState {
  readonly layout: DockLayoutStateV2;
  readonly activePresetId: string | null;
}

export const INITIAL_DOCK_STATE: DockReducerState = {
  layout: LAYOUT_PRESET_STUDIO,
  activePresetId: LAYOUT_PRESET_STUDIO.id,
};

/** R2: center is now a real dockable zone, searched exactly like left/right/bottom for "where does this panel currently live" — see contracts/dock.ts's header for why this is the actual fix for the owner-confirmed R1 defect. */
const ZONE_IDS: readonly DockZoneId[] = ['left', 'right', 'bottom', 'center'];

function findZoneOfPanel(layout: DockLayoutStateV2, panelId: DockablePanelId): DockZoneId | undefined {
  return ZONE_IDS.find((zone) => collectPanelIds(layout.zones[zone].root).includes(panelId));
}

/**
 * Pure state transitions only — no DOM, no side effects, no persistence
 * (that's DockLayoutProvider's job). `locked` short-circuits every
 * mutating action except TOGGLE_LOCK/RESET_LAYOUT/APPLY_PRESET itself,
 * so a locked layout genuinely can't be nudged out of shape by anything
 * else — unchanged invariant from v1.
 */
export function dockReducer(state: DockReducerState, action: DockAction): DockReducerState {
  if (state.layout.locked && action.type !== 'TOGGLE_LOCK' && action.type !== 'RESET_LAYOUT' && action.type !== 'APPLY_PRESET') {
    return state;
  }

  switch (action.type) {
    case 'DOCK_PANEL': {
      const fromZone = findZoneOfPanel(state.layout, action.panelId);
      // Dropping a panel back onto the ONLY node in its own 1-panel
      // stack, as a split, would try to wrap a node that no longer
      // exists once removal empties that stack — a real invalid-drop
      // case, not a crash: detect it and no-op.
      if (fromZone === action.toZone && action.targetNodeId) {
        const soleStack = findNode(state.layout.zones[fromZone].root, action.targetNodeId);
        if (soleStack?.type === 'tabs' && soleStack.panelIds.length === 1 && soleStack.panelIds[0] === action.panelId) {
          return state;
        }
      }

      let zones = { ...state.layout.zones };
      if (fromZone) {
        zones = { ...zones, [fromZone]: { ...zones[fromZone], root: removePanel(zones[fromZone].root, action.panelId) } };
      }

      const targetZoneState = zones[action.toZone];
      let nextRoot = targetZoneState.root;

      if (!nextRoot) {
        // Empty zone — the panel becomes its first content regardless of requested mode/target.
        nextRoot = { type: 'tabs', id: `${action.toZone}-root-${action.panelId}`, panelIds: [action.panelId], activePanelId: action.panelId };
      } else if (action.targetNodeId && findNode(nextRoot, action.targetNodeId)) {
        nextRoot =
          action.mode === 'tab'
            ? insertAsTab(nextRoot, action.targetNodeId, action.panelId)
            : insertAsSplit(nextRoot, action.targetNodeId, action.edge ?? 'right', action.panelId);
      } else {
        // Non-empty zone but no resolvable target — invalid drop, ignored (tree unchanged).
        return state;
      }

      zones = { ...zones, [action.toZone]: { ...targetZoneState, root: nextRoot, collapsed: false } };
      return { ...state, layout: { ...state.layout, zones }, activePresetId: null };
    }

    case 'REORDER_TAB': {
      const zone = state.layout.zones[action.zone];
      if (!zone.root) return state;
      const nextRoot = reorderTab(zone.root, action.stackId, action.panelId, action.toIndex);
      return { ...state, layout: { ...state.layout, zones: { ...state.layout.zones, [action.zone]: { ...zone, root: nextRoot } } }, activePresetId: null };
    }

    case 'ACTIVATE_TAB': {
      const zone = state.layout.zones[action.zone];
      if (!zone.root) return state;
      const nextRoot = activateTab(zone.root, action.stackId, action.panelId);
      return { ...state, layout: { ...state.layout, zones: { ...state.layout.zones, [action.zone]: { ...zone, root: nextRoot } } }, activePresetId: null };
    }

    case 'RESIZE_SPLIT_GUTTER': {
      const zone = state.layout.zones[action.zone];
      if (!zone.root) return state;
      const nextRoot = resizeSplitGutter(zone.root, action.splitId, action.gutterIndex, action.delta);
      return { ...state, layout: { ...state.layout, zones: { ...state.layout.zones, [action.zone]: { ...zone, root: nextRoot } } }, activePresetId: null };
    }

    case 'RESIZE_ZONE': {
      const zone = state.layout.zones[action.zone];
      return {
        ...state,
        layout: { ...state.layout, zones: { ...state.layout.zones, [action.zone]: { ...zone, size: action.size } } },
        activePresetId: null,
      };
    }

    case 'COLLAPSE_ZONE': {
      const zone = state.layout.zones[action.zone];
      return {
        ...state,
        layout: { ...state.layout, zones: { ...state.layout.zones, [action.zone]: { ...zone, collapsed: true } } },
        activePresetId: null,
      };
    }

    case 'RESTORE_ZONE': {
      const zone = state.layout.zones[action.zone];
      return {
        ...state,
        layout: { ...state.layout, zones: { ...state.layout.zones, [action.zone]: { ...zone, collapsed: false } } },
        activePresetId: null,
      };
    }

    case 'MAXIMIZE_PANEL':
      return { ...state, layout: { ...state.layout, maximizedPanelId: action.panelId }, activePresetId: null };

    case 'RESTORE_MAXIMIZED':
      return { ...state, layout: { ...state.layout, maximizedPanelId: undefined }, activePresetId: null };

    case 'TOGGLE_LOCK':
      return { ...state, layout: { ...state.layout, locked: !state.layout.locked } };

    case 'RESET_LAYOUT': {
      const preset = state.activePresetId ? findLayoutPreset(state.activePresetId) : undefined;
      const target = preset ?? LAYOUT_PRESET_STUDIO;
      return { layout: target, activePresetId: target.id };
    }

    case 'APPLY_PRESET': {
      const preset = findLayoutPreset(action.presetId);
      if (!preset) return state;
      return { layout: preset, activePresetId: preset.id };
    }

    /**
     * Gate I Dense Product Completion, Part X — named saved layouts. A
     * saved layout is a full, real `DockLayoutStateV2` snapshot (the
     * user's own past configuration), applied verbatim — never looked up
     * by id against the built-in `LAYOUT_PRESETS` (that's APPLY_PRESET's
     * job). Treated as a custom layout afterward (`activePresetId:
     * null`), exactly like any other manual change.
     */
    case 'APPLY_LAYOUT_STATE':
      return { layout: action.layout, activePresetId: null };

    /**
     * R2 §6 — a migrated (v1/v2-prior) or otherwise genuinely-emptied
     * center zone gets the real default Studio composition
     * (`defaultCenterZone()`, the same one every fresh install starts
     * with) instead of staying an empty, uncomposable center. Idempotent
     * (no-op once center already has real content) and deliberately does
     * NOT clear `activePresetId` — this is a one-time hydration
     * correction, not a user customization.
     */
    case 'SEED_CENTER_IF_EMPTY': {
      if (state.layout.zones.center.root !== null) return state;
      const center: DockZoneStateV2 = defaultCenterZone();
      return { ...state, layout: { ...state.layout, zones: { ...state.layout.zones, center } } };
    }

    default:
      return state;
  }
}
