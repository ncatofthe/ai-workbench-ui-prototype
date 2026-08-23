import { describe, expect, it } from 'vitest';
import type { TabStackNode } from '../../../contracts/dock';
import { dockReducer } from './dock-reducer';
import type { DockReducerState } from './dock-reducer';
import { collectPanelIds } from './dock-tree';
import { LAYOUT_PRESET_STUDIO } from './dock-presets';

function baseState(): DockReducerState {
  return { layout: LAYOUT_PRESET_STUDIO, activePresetId: LAYOUT_PRESET_STUDIO.id };
}

/**
 * Reducer-level tests (Interaction & UX Systems Remediation R2 §16) —
 * the owner explicitly asked for coverage beyond pure tree helpers:
 * duplicate-panel prevention, invalid-target handling, and center as a
 * real cross-zone move target, all exercised through real `DOCK_PANEL`
 * actions against `LAYOUT_PRESET_STUDIO`'s actual starting shape (Chat in
 * `right`, the 8-panel Studio composition in `center`), not synthetic
 * fixtures.
 */
describe('dockReducer — DOCK_PANEL', () => {
  it('moves a panel from right into center as a new split, never leaving it in both places', () => {
    const state = dockReducer(baseState(), {
      type: 'DOCK_PANEL',
      panelId: 'chat',
      toZone: 'center',
      targetNodeId: 'studio-center-root',
      mode: 'split',
      edge: 'right',
    });
    expect(state.layout.zones.right.root).toBeNull();
    const centerIds = collectPanelIds(state.layout.zones.center.root);
    expect(centerIds.filter((id) => id === 'chat')).toHaveLength(1);
    expect(centerIds).toContain('chat');
    expect(centerIds).toContain('code'); // original center content still present
  });

  it('moves a panel from center into an EMPTY bottom zone (Detach Terminal, drop below Chat\'s zone when bottom starts empty)', () => {
    const state = dockReducer(baseState(), { type: 'DOCK_PANEL', panelId: 'terminal', toZone: 'bottom', mode: 'tab' });
    expect(state.layout.zones.bottom.root).toMatchObject({ type: 'tabs', panelIds: ['terminal'] });
    expect(collectPanelIds(state.layout.zones.center.root)).not.toContain('terminal');
  });

  it('joining a panel as a tab into a target that already contains it is idempotent — no duplicate tab', () => {
    const once = dockReducer(baseState(), { type: 'DOCK_PANEL', panelId: 'terminal', toZone: 'center', targetNodeId: 'studio-center-root', mode: 'tab' });
    const twice = dockReducer(once, { type: 'DOCK_PANEL', panelId: 'terminal', toZone: 'center', targetNodeId: 'studio-center-root', mode: 'tab' });
    const ids = collectPanelIds(twice.layout.zones.center.root);
    expect(ids.filter((id) => id === 'terminal')).toHaveLength(1);
  });

  it('an invalid target (unknown node id, non-empty zone) is silently ignored — tree unchanged', () => {
    const before = baseState();
    const after = dockReducer(before, { type: 'DOCK_PANEL', panelId: 'chat', toZone: 'center', targetNodeId: 'does-not-exist', mode: 'tab' });
    expect(after.layout.zones.center.root).toEqual(before.layout.zones.center.root);
    expect(after.layout.zones.right.root).toEqual(before.layout.zones.right.root);
  });

  it('dropping the sole panel of a 1-panel stack back onto itself as a split is a no-op, not a crash', () => {
    const state = baseState();
    const rightRootId = (state.layout.zones.right.root as TabStackNode).id;
    const after = dockReducer(state, { type: 'DOCK_PANEL', panelId: 'chat', toZone: 'right', targetNodeId: rightRootId, mode: 'split', edge: 'left' });
    expect(after).toEqual(state);
  });

  it('a locked layout ignores DOCK_PANEL entirely', () => {
    const locked: DockReducerState = { layout: { ...LAYOUT_PRESET_STUDIO, locked: true }, activePresetId: LAYOUT_PRESET_STUDIO.id };
    const after = dockReducer(locked, { type: 'DOCK_PANEL', panelId: 'chat', toZone: 'bottom', mode: 'tab' });
    expect(after).toEqual(locked);
  });
});

describe('dockReducer — SEED_CENTER_IF_EMPTY', () => {
  it('seeds a real default composition when center is null (post-migration state)', () => {
    const emptied: DockReducerState = {
      layout: { ...LAYOUT_PRESET_STUDIO, zones: { ...LAYOUT_PRESET_STUDIO.zones, center: { root: null, collapsed: false } } },
      activePresetId: LAYOUT_PRESET_STUDIO.id,
    };
    const seeded = dockReducer(emptied, { type: 'SEED_CENTER_IF_EMPTY' });
    expect(seeded.layout.zones.center.root).not.toBeNull();
    expect(collectPanelIds(seeded.layout.zones.center.root)).toContain('code');
  });

  it('is idempotent — a no-op when center already has real content', () => {
    const state = baseState();
    const after = dockReducer(state, { type: 'SEED_CENTER_IF_EMPTY' });
    expect(after).toEqual(state);
  });
});

describe('dockReducer — RESET_LAYOUT', () => {
  it('returns to the active preset after arbitrary manual changes', () => {
    const moved = dockReducer(baseState(), { type: 'DOCK_PANEL', panelId: 'chat', toZone: 'bottom', mode: 'tab' });
    expect(moved.activePresetId).toBeNull();
    const reset = dockReducer(moved, { type: 'RESET_LAYOUT' });
    expect(reset.layout).toEqual(LAYOUT_PRESET_STUDIO);
    expect(reset.activePresetId).toBe('studio');
  });
});
