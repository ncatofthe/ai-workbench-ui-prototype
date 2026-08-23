import { describe, expect, it } from 'vitest';
import type { DockLayoutStateV1, DockablePanelId, LayoutNode, SplitNode, TabStackNode } from '../../../contracts/dock';
import {
  activateTab,
  collectPanelIds,
  findFirstTabStack,
  findNode,
  findTabStackOfPanel,
  insertAsSplit,
  insertAsTab,
  MIN_SPLIT_RATIO,
  migrateV1ToV3,
  migrateV2PriorToV3,
  removePanel,
  reorderTab,
  resizeSplitGutter,
} from './dock-tree';

function tabs(id: string, panelIds: DockablePanelId[], activePanelId?: DockablePanelId): TabStackNode {
  return { type: 'tabs', id, panelIds, activePanelId: activePanelId ?? panelIds[0] };
}

function split(id: string, orientation: 'horizontal' | 'vertical', children: LayoutNode[], ratios: number[]): SplitNode {
  return { type: 'split', id, orientation, children, ratios };
}

describe('collectPanelIds / findNode / findTabStackOfPanel / findFirstTabStack', () => {
  it('walks a nested tree correctly', () => {
    const tree = split('s1', 'horizontal', [tabs('t1', ['chat']), tabs('t2', ['tests', 'assistant'], 'tests')], [0.5, 0.5]);
    expect(collectPanelIds(tree)).toEqual(['chat', 'tests', 'assistant']);
    expect(findNode(tree, 't2')).toEqual(tabs('t2', ['tests', 'assistant'], 'tests'));
    expect(findNode(tree, 'nope')).toBeUndefined();
    expect(findTabStackOfPanel(tree, 'assistant')?.id).toBe('t2');
    expect(findTabStackOfPanel(tree, 'terminal')).toBeUndefined();
    expect(findFirstTabStack(tree)?.id).toBe('t1');
  });

  it('returns [] / undefined for a null root without throwing', () => {
    expect(collectPanelIds(null)).toEqual([]);
    expect(findNode(null, 'x')).toBeUndefined();
    expect(findTabStackOfPanel(null, 'chat')).toBeUndefined();
    expect(findFirstTabStack(null)).toBeUndefined();
  });
});

describe('removePanel', () => {
  it('removes a panel from a single-panel stack, collapsing the zone to null', () => {
    const tree = tabs('t1', ['chat']);
    expect(removePanel(tree, 'chat')).toBeNull();
  });

  it('removes one tab from a multi-panel stack and reassigns activePanelId if it was active', () => {
    const tree = tabs('t1', ['chat', 'assistant'], 'chat');
    const result = removePanel(tree, 'chat') as TabStackNode;
    expect(result.panelIds).toEqual(['assistant']);
    expect(result.activePanelId).toBe('assistant');
  });

  it('collapses a split down to its one surviving child, renormalizing ratios', () => {
    const tree = split('s1', 'horizontal', [tabs('t1', ['chat']), tabs('t2', ['tests'])], [0.3, 0.7]);
    const result = removePanel(tree, 'chat');
    expect(result).toEqual(tabs('t2', ['tests']));
  });

  it('renormalizes ratios across 3+ children when one is removed', () => {
    const tree = split('s1', 'horizontal', [tabs('t1', ['chat']), tabs('t2', ['assistant']), tabs('t3', ['tests'])], [0.2, 0.3, 0.5]);
    const result = removePanel(tree, 'assistant') as SplitNode;
    expect(result.type).toBe('split');
    expect(result.children.map((c) => (c as TabStackNode).panelIds[0])).toEqual(['chat', 'tests']);
    expect(result.ratios[0] + result.ratios[1]).toBeCloseTo(1);
    expect(result.ratios[0]).toBeCloseTo(0.2 / 0.7);
  });

  it('is a no-op when the panel is not present anywhere in the tree', () => {
    const tree = tabs('t1', ['chat']);
    expect(removePanel(tree, 'terminal')).toEqual(tree);
  });

  it('returns null for a null root', () => {
    expect(removePanel(null, 'chat')).toBeNull();
  });
});

describe('insertAsTab', () => {
  it('appends a new panel to the target stack and makes it active', () => {
    const tree = tabs('t1', ['chat']);
    const result = insertAsTab(tree, 't1', 'assistant') as TabStackNode;
    expect(result.panelIds).toEqual(['chat', 'assistant']);
    expect(result.activePanelId).toBe('assistant');
  });

  it('is idempotent — inserting a panel already present just activates it, never duplicates', () => {
    const tree = tabs('t1', ['chat', 'assistant'], 'chat');
    const result = insertAsTab(tree, 't1', 'assistant') as TabStackNode;
    expect(result.panelIds).toEqual(['chat', 'assistant']);
    expect(result.activePanelId).toBe('assistant');
  });

  it('leaves the tree unchanged when the target id does not resolve to a tab stack', () => {
    const tree = tabs('t1', ['chat']);
    expect(insertAsTab(tree, 'missing', 'assistant')).toEqual(tree);
  });
});

describe('insertAsSplit', () => {
  it.each([
    ['left', 'horizontal', 0],
    ['right', 'horizontal', 1],
    ['top', 'vertical', 0],
    ['bottom', 'vertical', 1],
  ] as const)('wraps the target with a new %s split (orientation %s, new leaf at index %i)', (edge, orientation, newLeafIndex) => {
    const tree = tabs('t1', ['chat']);
    const result = insertAsSplit(tree, 't1', edge, 'tests') as SplitNode;
    expect(result.type).toBe('split');
    expect(result.orientation).toBe(orientation);
    expect(result.ratios).toEqual([0.5, 0.5]);
    expect((result.children[newLeafIndex] as TabStackNode).panelIds).toEqual(['tests']);
    const otherIndex = newLeafIndex === 0 ? 1 : 0;
    expect(result.children[otherIndex]).toEqual(tabs('t1', ['chat']));
  });

  it('can target a node nested inside an existing split', () => {
    const tree = split('s1', 'horizontal', [tabs('t1', ['chat']), tabs('t2', ['tests'])], [0.5, 0.5]);
    const result = insertAsSplit(tree, 't2', 'bottom', 'assistant') as SplitNode;
    const rightBranch = result.children[1] as SplitNode;
    expect(rightBranch.type).toBe('split');
    expect(rightBranch.orientation).toBe('vertical');
    expect((rightBranch.children[0] as TabStackNode).panelIds).toEqual(['tests']);
    expect((rightBranch.children[1] as TabStackNode).panelIds).toEqual(['assistant']);
  });
});

describe('activateTab / reorderTab', () => {
  it('activateTab only affects the named stack and a real member panel', () => {
    const tree = split('s1', 'horizontal', [tabs('t1', ['chat', 'assistant'], 'chat'), tabs('t2', ['tests'])], [0.5, 0.5]);
    const result = activateTab(tree, 't1', 'assistant') as SplitNode;
    expect((result.children[0] as TabStackNode).activePanelId).toBe('assistant');
    // a panel id that isn't actually in that stack must not be accepted
    const noop = activateTab(tree, 't1', 'tests') as SplitNode;
    expect((noop.children[0] as TabStackNode).activePanelId).toBe('chat');
  });

  it('reorderTab moves a panel to a new index within its own stack, clamping out-of-range indices', () => {
    const tree = tabs('t1', ['chat', 'assistant', 'tests']);
    expect((reorderTab(tree, 't1', 'chat', 2) as TabStackNode).panelIds).toEqual(['assistant', 'tests', 'chat']);
    expect((reorderTab(tree, 't1', 'tests', 0) as TabStackNode).panelIds).toEqual(['tests', 'chat', 'assistant']);
    expect((reorderTab(tree, 't1', 'chat', 999) as TabStackNode).panelIds).toEqual(['assistant', 'tests', 'chat']);
  });
});

describe('resizeSplitGutter', () => {
  it('moves ratio mass only between the two children adjacent to the dragged gutter', () => {
    const tree = split('s1', 'horizontal', [tabs('t1', ['chat']), tabs('t2', ['assistant']), tabs('t3', ['tests'])], [0.34, 0.33, 0.33]);
    const result = resizeSplitGutter(tree, 's1', 0, 0.1) as SplitNode;
    expect(result.ratios[0]).toBeCloseTo(0.44);
    expect(result.ratios[1]).toBeCloseTo(0.23);
    expect(result.ratios[2]).toBe(0.33); // untouched sibling
  });

  it('never lets a child cross below MIN_SPLIT_RATIO in either direction', () => {
    const tree = split('s1', 'horizontal', [tabs('t1', ['chat']), tabs('t2', ['assistant'])], [0.5, 0.5]);
    const grown = resizeSplitGutter(tree, 's1', 0, 5) as SplitNode; // absurd delta
    expect(grown.ratios[0]).toBeCloseTo(1 - MIN_SPLIT_RATIO);
    expect(grown.ratios[1]).toBeCloseTo(MIN_SPLIT_RATIO);

    const shrunk = resizeSplitGutter(tree, 's1', 0, -5) as SplitNode;
    expect(shrunk.ratios[0]).toBeCloseTo(MIN_SPLIT_RATIO);
    expect(shrunk.ratios[1]).toBeCloseTo(1 - MIN_SPLIT_RATIO);
  });

  it('is a no-op for an unknown split id', () => {
    const tree = tabs('t1', ['chat']);
    expect(resizeSplitGutter(tree, 'missing', 0, 0.1)).toEqual(tree);
  });
});

describe('migrateV1ToV3', () => {
  it('converts each zone panels array (sorted by order) into a TabStackNode, honoring activePanelId, and always seeds center as null (not v1\'s always-empty stub)', () => {
    const v1: DockLayoutStateV1 = {
      id: 'studio',
      label: 'Studio',
      zones: {
        left: { panels: [], collapsed: false },
        center: { panels: [], collapsed: false },
        right: {
          panels: [
            { panelId: 'assistant' as never, order: 1 },
            { panelId: 'chat' as never, order: 0 },
          ],
          activePanelId: 'chat' as never,
          collapsed: false,
          size: 400,
        },
        bottom: { panels: [{ panelId: 'tests' as never, order: 0 }], collapsed: true, size: 200 },
      },
      locked: true,
    };

    const v3 = migrateV1ToV3(v1);
    expect(v3.schemaVersion).toBe(3);
    expect(v3.locked).toBe(true);
    expect(v3.zones.left.root).toBeNull();
    expect(v3.zones.center.root).toBeNull();
    expect(v3.zones.right.root).toMatchObject({
      type: 'tabs',
      panelIds: ['chat', 'assistant'],
      activePanelId: 'chat',
    });
    expect(v3.zones.right.size).toBe(400);
    expect(v3.zones.bottom.collapsed).toBe(true);
    expect((v3.zones.bottom.root as TabStackNode).panelIds).toEqual(['tests']);
  });

  it('falls back to the first panel as active when a v1 zone never set activePanelId', () => {
    const v1: DockLayoutStateV1 = {
      id: 'x',
      label: 'x',
      zones: {
        left: { panels: [{ panelId: 'chat' as never, order: 0 }], collapsed: false },
        center: { panels: [], collapsed: false },
        right: { panels: [], collapsed: false },
        bottom: { panels: [], collapsed: false },
      },
      locked: false,
    };
    const v3 = migrateV1ToV3(v1);
    expect((v3.zones.left.root as TabStackNode).activePanelId).toBe('chat');
  });
});

describe('serialization', () => {
  it('a tree round-trips through JSON.stringify/parse with no loss', () => {
    const tree = split('s1', 'horizontal', [tabs('t1', ['chat', 'assistant'], 'assistant'), tabs('t2', ['code', 'terminal'], 'code')], [0.3, 0.7]);
    const roundTripped = JSON.parse(JSON.stringify(tree));
    expect(roundTripped).toEqual(tree);
  });
});

describe('duplicate panel prevention', () => {
  it('insertAsTab into a stack that already holds the panel elsewhere in a WIDER tree does not duplicate it if removePanel ran first (the real reducer flow)', () => {
    // This is the actual invariant the reducer relies on: DOCK_PANEL always
    // calls removePanel(panelId) against the WHOLE layout before inserting,
    // so a panel is never resolvable via collectPanelIds() in two places
    // after a real move. Exercised here at the tree level.
    let tree: LayoutNode = split('s1', 'horizontal', [tabs('t1', ['chat']), tabs('t2', ['tests'])], [0.5, 0.5]);
    const afterRemoval = removePanel(tree, 'chat');
    expect(afterRemoval).not.toBeNull();
    tree = insertAsTab(afterRemoval as LayoutNode, 't2', 'chat');
    const ids = collectPanelIds(tree);
    expect(ids.filter((id) => id === 'chat')).toHaveLength(1);
  });
});

describe('migrateV2PriorToV3', () => {
  it('adds a real (empty) center zone to R1\'s v2 shape, leaving left/right/bottom untouched', () => {
    const v2Prior = {
      schemaVersion: 2 as const,
      id: 'studio',
      label: 'Studio',
      zones: {
        left: { root: null, collapsed: false },
        right: { root: tabs('r1', ['chat']), collapsed: false, size: 380 },
        bottom: { root: null, collapsed: false },
      },
      locked: false,
    };
    const v3 = migrateV2PriorToV3(v2Prior);
    expect(v3.schemaVersion).toBe(3);
    expect(v3.zones.center.root).toBeNull();
    expect(v3.zones.right).toEqual(v2Prior.zones.right);
  });
});
