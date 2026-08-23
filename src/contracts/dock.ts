/**
 * Docking Workbench Contract — v3 (Interaction & UX Systems Remediation
 * R2). Originated Gate I UI Architecture Contract Block, Part D.
 *
 * R2 correction, disclosed plainly: R1's "DockManager v2" kept CENTER
 * fixed to the route Outlet and never a drop target — real owner mouse
 * verification found that this meant Code/Terminal/Preview/Tests/Diff
 * (Studio's actual work surfaces) were NOT first-class dockable panels
 * at all, only Chat/Assistant/Tests-as-a-second-instance were. That was
 * a genuine architecture defect, not a cosmetic one. v3's real fix:
 * CENTER is now a real zone holding a real `LayoutNode` tree, exactly
 * like left/right/bottom — see `DockZoneId` below, now with no
 * exclusions. It is rendered by `StudioDockWorkspace.tsx` (Studio route
 * only; every other route's center still renders its own plain page
 * content, unaffected) using the exact same `LayoutNodeRenderer` and
 * `useDockLayout()` state left/right/bottom already used — one tree,
 * one reducer, one drag context, real cross-zone moves including into
 * and out of center. See LayoutNodeRenderer.tsx / dock-reducer.ts /
 * StudioDockWorkspace.tsx headers for the mechanics.
 *
 * `LayoutNode` is `SplitNode | TabStackNode` — a `TabStackNode` holding
 * exactly one panel behaves as a plain single panel (no tab strip
 * renders below 2 panels), so a separate `PanelNode` leaf type is
 * structurally redundant — a disclosed simplification, not a missing
 * feature.
 *
 * Persisted to localStorage under `ai-workbench:dock-layout-v1` (key
 * name kept across all schema versions — the payload's own
 * `schemaVersion` field is what a reader keys migration on) — see
 * `DockLayoutProvider.tsx`. Still view-only state: never project truth,
 * agent status, owner decisions, evidence, or any other domain data.
 */

export type DockZoneId = 'left' | 'center' | 'right' | 'bottom';

/**
 * Every panel identity DockManager could place — a superset of what's
 * actually registered/renderable today (see panel-registry.tsx's
 * `RENDERABLE_PANEL_IDS`). Adding a variant here does not make a panel
 * appear; it only makes it addressable by a layout. R2 adds the 5
 * former Workspace-tab-only ids (`code`/`preview`/`architecture`/
 * `docs`/`artifacts` — `terminal`/`tests`/`diff` already existed) now
 * that they're real first-class dockable panels, not internal tabs of a
 * separate, non-dockable component.
 */
export type DockablePanelId =
  | 'chat'
  | 'assistant'
  | 'owner-inbox'
  | 'review-queue'
  | 'evidence'
  | 'risks'
  | 'terminal'
  | 'tests'
  | 'diff'
  | 'code'
  | 'preview'
  | 'architecture'
  | 'docs'
  | 'artifacts';

export type LayoutNodeId = string;

/** A tab group — 1 or more panels sharing one slot; the frontmost one is `activePanelId`. */
export interface TabStackNode {
  readonly type: 'tabs';
  readonly id: LayoutNodeId;
  readonly panelIds: readonly DockablePanelId[];
  readonly activePanelId: DockablePanelId;
}

/**
 * A bounded split — `orientation: 'horizontal'` lays `children` out
 * left-to-right, `'vertical'` top-to-bottom (matching CSS flex-direction
 * naming, not the resize-handle's cursor direction). `ratios` is
 * parallel to `children`, always sums to 1, each entry always >=
 * `MIN_SPLIT_RATIO` (dock-tree.ts) — no zero-size panel is ever a valid
 * persisted state.
 */
export interface SplitNode {
  readonly type: 'split';
  readonly id: LayoutNodeId;
  readonly orientation: 'horizontal' | 'vertical';
  readonly children: readonly LayoutNode[];
  readonly ratios: readonly number[];
}

export type LayoutNode = SplitNode | TabStackNode;

export interface DockZoneStateV2 {
  /** `null` = the zone is genuinely empty and does not render at all — same "no ghost empty zone" rule v1 had. Studio's CENTER zone gets a real default tree seeded by `StudioDockWorkspace.tsx` on first render rather than a hardcoded value here, so it stays exactly the same seeding logic whether starting fresh, migrated, or emptied by the user. */
  readonly root: LayoutNode | null;
  /** px — width for left/right, height for bottom. Unused/undefined for center. */
  readonly size?: number;
  readonly collapsed: boolean;
}

export interface DockLayoutStateV2 {
  readonly schemaVersion: 3;
  readonly id: string;
  readonly label: string;
  readonly zones: Readonly<Record<DockZoneId, DockZoneStateV2>>;
  /** A single panel filling the whole shell, bypassing zones. */
  readonly maximizedPanelId?: DockablePanelId;
  /** When true, the layout ignores drag/resize/collapse/dock input entirely. */
  readonly locked: boolean;
}

// ---------------------------------------------------------------------
// Prior persisted shapes — kept ONLY as migration source types
// (dock-tree.ts's `migrateV1ToV2`/`migrateV2ToV3`). Nothing in the live
// app constructs these anymore.
// ---------------------------------------------------------------------

export interface PanelDockStateV1 {
  readonly panelId: DockablePanelId;
  readonly order: number;
}

export interface DockZoneStateV1 {
  readonly panels: readonly PanelDockStateV1[];
  readonly activePanelId?: DockablePanelId;
  readonly size?: number;
  readonly collapsed: boolean;
}

export interface DockLayoutStateV1 {
  readonly id: string;
  readonly label: string;
  readonly zones: Readonly<Record<DockZoneId, DockZoneStateV1>>;
  readonly maximizedPanelId?: DockablePanelId;
  readonly locked: boolean;
  /** Absent on real v1 state (it predates this field) — its absence is exactly what `dock-tree.ts` keys migration on. */
  readonly schemaVersion?: undefined;
}

/** R1's shape — `zones` had no `center` key at all (center was hardcoded non-dockable). */
export interface DockLayoutStateV2Prior {
  readonly schemaVersion: 2;
  readonly id: string;
  readonly label: string;
  readonly zones: Readonly<Record<'left' | 'right' | 'bottom', DockZoneStateV2>>;
  readonly maximizedPanelId?: DockablePanelId;
  readonly locked: boolean;
}
