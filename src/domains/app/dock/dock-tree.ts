import type {
  DockLayoutStateV1,
  DockLayoutStateV2,
  DockLayoutStateV2Prior,
  DockZoneId,
  DockablePanelId,
  DockZoneStateV1,
  DockZoneStateV2,
  LayoutNode,
  LayoutNodeId,
  SplitNode,
  TabStackNode,
} from '../../../contracts/dock';

/** No split child is ever allowed to shrink to invisibility — a genuine floor, not a cosmetic minimum. */
export const MIN_SPLIT_RATIO = 0.12;

let nodeIdCounter = 0;
export function createNodeId(): LayoutNodeId {
  nodeIdCounter += 1;
  return `node-${Date.now().toString(36)}-${nodeIdCounter}`;
}

export function isSplit(node: LayoutNode): node is SplitNode {
  return node.type === 'split';
}
export function isTabStack(node: LayoutNode): node is TabStackNode {
  return node.type === 'tabs';
}

function makeTabStack(panelIds: readonly DockablePanelId[], activePanelId: DockablePanelId): TabStackNode {
  return { type: 'tabs', id: createNodeId(), panelIds, activePanelId };
}

/** Every panel id present anywhere in a (sub)tree, depth-first. */
export function collectPanelIds(node: LayoutNode | null): DockablePanelId[] {
  if (!node) return [];
  if (isTabStack(node)) return [...node.panelIds];
  return node.children.flatMap(collectPanelIds);
}

export function findNode(node: LayoutNode | null, id: LayoutNodeId): LayoutNode | undefined {
  if (!node) return undefined;
  if (node.id === id) return node;
  if (isTabStack(node)) return undefined;
  for (const child of node.children) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return undefined;
}

/** First TabStackNode found depth-first — used by the keyboard "move to zone" fallback to pick a sane default join target when a zone is non-empty but no specific node was chosen. */
export function findFirstTabStack(node: LayoutNode | null): TabStackNode | undefined {
  if (!node) return undefined;
  if (isTabStack(node)) return node;
  for (const child of node.children) {
    const found = findFirstTabStack(child);
    if (found) return found;
  }
  return undefined;
}

export function findTabStackOfPanel(node: LayoutNode | null, panelId: DockablePanelId): TabStackNode | undefined {
  if (!node) return undefined;
  if (isTabStack(node)) return node.panelIds.includes(panelId) ? node : undefined;
  for (const child of node.children) {
    const found = findTabStackOfPanel(child, panelId);
    if (found) return found;
  }
  return undefined;
}

/**
 * Removes one panel from wherever it lives in the tree. If its
 * TabStackNode becomes empty, that node is dropped from its parent
 * SplitNode; if a SplitNode is left with exactly one child, the
 * SplitNode itself is replaced by that one remaining child (no
 * degenerate single-child split ever persists); if the whole tree
 * becomes empty, returns `null`. Ratios of surviving siblings are
 * renormalized to sum to 1 after a child is dropped.
 */
export function removePanel(node: LayoutNode | null, panelId: DockablePanelId): LayoutNode | null {
  if (!node) return null;

  if (isTabStack(node)) {
    if (!node.panelIds.includes(panelId)) return node;
    const remaining = node.panelIds.filter((id) => id !== panelId);
    if (remaining.length === 0) return null;
    const activePanelId = node.activePanelId === panelId ? remaining[0] : node.activePanelId;
    return { ...node, panelIds: remaining, activePanelId };
  }

  const nextChildren: LayoutNode[] = [];
  const nextRatios: number[] = [];
  node.children.forEach((child, index) => {
    const result = removePanel(child, panelId);
    if (result) {
      nextChildren.push(result);
      nextRatios.push(node.ratios[index]);
    }
  });

  if (nextChildren.length === 0) return null;
  if (nextChildren.length === 1) return nextChildren[0];

  const ratioSum = nextRatios.reduce((sum, ratio) => sum + ratio, 0) || 1;
  return { ...node, children: nextChildren, ratios: nextRatios.map((ratio) => ratio / ratioSum) };
}

/** Appends a panel to an existing TabStackNode as a new tab, made active. No-op if the target id doesn't resolve to a tab stack. */
export function insertAsTab(root: LayoutNode, targetStackId: LayoutNodeId, panelId: DockablePanelId): LayoutNode {
  function walk(node: LayoutNode): LayoutNode {
    if (isTabStack(node)) {
      if (node.id !== targetStackId) return node;
      if (node.panelIds.includes(panelId)) return { ...node, activePanelId: panelId };
      return { ...node, panelIds: [...node.panelIds, panelId], activePanelId: panelId };
    }
    return { ...node, children: node.children.map(walk) };
  }
  return walk(root);
}

/**
 * Wraps `targetNodeId` in a new 2-child SplitNode, placing a fresh
 * single-panel TabStackNode for `panelId` before/after it depending on
 * `edge`. `left`/`right` produce a horizontal split, `top`/`bottom` a
 * vertical one — a straightforward, always-correct "wrap" strategy; it
 * does not attempt to merge into an already-same-orientation parent
 * split to avoid an extra nesting level, which is a real but purely
 * cosmetic tree-minimality gap (disclosed in the remediation report),
 * not a correctness one.
 */
export function insertAsSplit(
  root: LayoutNode,
  targetNodeId: LayoutNodeId,
  edge: 'left' | 'right' | 'top' | 'bottom',
  panelId: DockablePanelId,
): LayoutNode {
  const orientation = edge === 'left' || edge === 'right' ? 'horizontal' : 'vertical';
  const newLeaf = makeTabStack([panelId], panelId);

  function walk(node: LayoutNode): LayoutNode {
    if (node.id === targetNodeId) {
      const children = edge === 'left' || edge === 'top' ? [newLeaf, node] : [node, newLeaf];
      return { type: 'split', id: createNodeId(), orientation, children, ratios: [0.5, 0.5] };
    }
    if (isTabStack(node)) return node;
    return { ...node, children: node.children.map(walk) };
  }
  return walk(root);
}

export function activateTab(root: LayoutNode, stackId: LayoutNodeId, panelId: DockablePanelId): LayoutNode {
  function walk(node: LayoutNode): LayoutNode {
    if (isTabStack(node)) return node.id === stackId && node.panelIds.includes(panelId) ? { ...node, activePanelId: panelId } : node;
    return { ...node, children: node.children.map(walk) };
  }
  return walk(root);
}

export function reorderTab(root: LayoutNode, stackId: LayoutNodeId, panelId: DockablePanelId, toIndex: number): LayoutNode {
  function walk(node: LayoutNode): LayoutNode {
    if (isTabStack(node)) {
      if (node.id !== stackId || !node.panelIds.includes(panelId)) return node;
      const without = node.panelIds.filter((id) => id !== panelId);
      const clampedIndex = Math.max(0, Math.min(toIndex, without.length));
      const reordered = [...without.slice(0, clampedIndex), panelId, ...without.slice(clampedIndex)];
      return { ...node, panelIds: reordered };
    }
    return { ...node, children: node.children.map(walk) };
  }
  return walk(root);
}

/**
 * Adjusts the ratio boundary between `children[gutterIndex]` and
 * `children[gutterIndex + 1]` only — every other sibling's ratio is
 * left untouched, matching the "drag one gutter, only its two
 * neighbours move" convention every IDE-style splitter uses. `delta` is
 * added to the first child's ratio and subtracted from the second's;
 * clamped so neither ever crosses `MIN_SPLIT_RATIO`.
 */
export function resizeSplitGutter(root: LayoutNode, splitId: LayoutNodeId, gutterIndex: number, delta: number): LayoutNode {
  function walk(node: LayoutNode): LayoutNode {
    if (isTabStack(node)) return node;
    if (node.id !== splitId) return { ...node, children: node.children.map(walk) };

    const ratios = [...node.ratios];
    const a = ratios[gutterIndex];
    const b = ratios[gutterIndex + 1];
    if (a === undefined || b === undefined) return node;

    const pairSum = a + b;
    const nextA = Math.min(pairSum - MIN_SPLIT_RATIO, Math.max(MIN_SPLIT_RATIO, a + delta));
    const nextB = pairSum - nextA;
    ratios[gutterIndex] = nextA;
    ratios[gutterIndex + 1] = nextB;
    return { ...node, ratios };
  }
  return walk(root);
}

function migrateZoneV1(zone: DockZoneStateV1): DockZoneStateV2 {
  const sorted = [...zone.panels].sort((a, b) => a.order - b.order);
  const panelIds = sorted.map((panel) => panel.panelId);
  const root: LayoutNode | null =
    panelIds.length === 0 ? null : makeTabStack(panelIds, zone.activePanelId ?? panelIds[0]);
  return { root, size: zone.size, collapsed: zone.collapsed };
}

/**
 * Converts a real v1 (`schemaVersion` absent) persisted layout — v1's
 * `zones.center` was always an empty stub (center was never dockable) —
 * into v3 shape. `center` always comes out `root: null` here regardless
 * of what v1 said; `StudioDockWorkspace.tsx` is responsible for seeding
 * a real default center composition on first render, the SAME seeding
 * logic used for a genuinely fresh install, so a migrated user and a new
 * user converge on the same real content rather than an empty center.
 * Pure, deterministic, never throws — malformed input is the caller's
 * problem (see DockLayoutProvider.tsx's try/catch).
 */
export function migrateV1ToV3(v1: DockLayoutStateV1): DockLayoutStateV2 {
  const zoneIds: DockZoneId[] = ['left', 'right', 'bottom'];
  const zones = Object.fromEntries(zoneIds.map((zoneId) => [zoneId, migrateZoneV1(v1.zones[zoneId])])) as Record<
    DockZoneId,
    DockZoneStateV2
  >;
  zones.center = { root: null, collapsed: false };
  return { schemaVersion: 3, id: v1.id, label: v1.label, zones, maximizedPanelId: v1.maximizedPanelId, locked: v1.locked };
}

/** R1's v2 shape had no `center` key (center was hardcoded non-dockable) — adds one, `root: null`, same seed-on-render handoff to `StudioDockWorkspace.tsx` as `migrateV1ToV3`. */
export function migrateV2PriorToV3(v2: DockLayoutStateV2Prior): DockLayoutStateV2 {
  return {
    schemaVersion: 3,
    id: v2.id,
    label: v2.label,
    zones: { ...v2.zones, center: { root: null, collapsed: false } },
    maximizedPanelId: v2.maximizedPanelId,
    locked: v2.locked,
  };
}
