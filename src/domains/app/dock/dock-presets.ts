import type { DockLayoutStateV2, DockablePanelId, DockZoneStateV2, TabStackNode } from '../../../contracts/dock';

function tabs(id: string, panelIds: readonly DockablePanelId[], activePanelId: DockablePanelId): TabStackNode {
  return { type: 'tabs', id, panelIds, activePanelId };
}

/**
 * Studio's CENTER default composition (Interaction & UX Systems
 * Remediation R2 §3/§4) — one tab stack holding all 5 required work
 * surfaces plus the 3 "architecturally ready" ones already promoted to
 * real dockable panels this pass, in the exact same order the old,
 * now-removed `Workspace`/`WorkspaceTabs` component used
 * (workspace-tabs.ts). This is what a fresh install AND a migrated user
 * both converge on — see `StudioDockWorkspace.tsx`'s seed-if-empty logic
 * and dock-tree.ts's `migrateV1ToV3`/`migrateV2PriorToV3`. Nothing looks
 * different from the old Workspace tab strip until the user actually
 * starts dragging.
 */
export function defaultCenterZone(): DockZoneStateV2 {
  return {
    root: tabs('studio-center-root', ['preview', 'code', 'terminal', 'tests', 'diff', 'architecture', 'docs', 'artifacts'], 'preview'),
    collapsed: false,
  };
}

/**
 * Layout presets (Gate I §Part I, tree shape since Interaction & UX
 * Systems Remediation §6/R2 §3) — deliberately named Focus / Studio /
 * Control Room, the SAME words Density uses, because the brief asks for
 * exactly those three. They are NOT the same concept — see
 * GATE_I_FINAL_APP_SHELL_DOCKING_CHAT_v1.md §8 for the explicit
 * distinction: a user can be at `density=control` with `layout=focus`,
 * or any other combination. The UI always labels these "Layout: …" to
 * avoid the two ever reading as one control.
 *
 * Each preset is a genuine, different `DockLayoutStateV2` — not the same
 * layout renamed three times. All 3 share the same `defaultCenterZone()`
 * — none of Focus/Studio/Control Room changes WHICH Studio surfaces
 * exist, only how Chat/Assistant are arranged around them, matching the
 * old Workspace tab strip's behavior exactly.
 */
export const LAYOUT_PRESET_FOCUS: DockLayoutStateV2 = {
  schemaVersion: 3,
  id: 'focus',
  label: 'Focus',
  zones: {
    left: { root: null, collapsed: false },
    center: defaultCenterZone(),
    right: { root: tabs('preset-focus-right', ['chat'], 'chat'), collapsed: true, size: 340 },
    bottom: { root: null, collapsed: false },
  },
  locked: false,
};

export const LAYOUT_PRESET_STUDIO: DockLayoutStateV2 = {
  schemaVersion: 3,
  id: 'studio',
  label: 'Studio',
  zones: {
    left: { root: null, collapsed: false },
    center: defaultCenterZone(),
    right: { root: tabs('preset-studio-right', ['chat'], 'chat'), collapsed: false, size: 380 },
    bottom: { root: null, collapsed: false },
  },
  locked: false,
};

/**
 * Control Room additionally docks Tests at the bottom (Gate I Workspace
 * Infrastructure, Part P) — Tests remains real content wherever it's
 * docked (center's default tab stack OR here), the SAME `GlobalTestsPanel`
 * instance/type either way, never duplicated state — the exact
 * "one surface implementation, many positions" invariant R2 requires.
 * Since Tests is pulled out of center's default stack here, it's omitted
 * from center's initial tab list for this preset specifically so it
 * isn't listed twice at once.
 */
export const LAYOUT_PRESET_CONTROL: DockLayoutStateV2 = {
  schemaVersion: 3,
  id: 'control',
  label: 'Control Room',
  zones: {
    left: { root: null, collapsed: false },
    center: { root: tabs('preset-control-center', ['preview', 'code', 'terminal', 'diff', 'architecture', 'docs', 'artifacts'], 'preview'), collapsed: false },
    right: {
      root: tabs('preset-control-right', ['chat', 'assistant'], 'chat'),
      collapsed: false,
      size: 420,
    },
    bottom: { root: tabs('preset-control-bottom', ['tests'], 'tests'), collapsed: false, size: 280 },
  },
  locked: false,
};

export const LAYOUT_PRESETS: readonly DockLayoutStateV2[] = [LAYOUT_PRESET_FOCUS, LAYOUT_PRESET_STUDIO, LAYOUT_PRESET_CONTROL];

export const DEFAULT_LAYOUT_PRESET_ID = 'studio';

export function findLayoutPreset(id: string): DockLayoutStateV2 | undefined {
  return LAYOUT_PRESETS.find((preset) => preset.id === id);
}
