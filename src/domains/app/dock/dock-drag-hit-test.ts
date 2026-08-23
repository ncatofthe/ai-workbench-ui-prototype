import type { DockZoneId } from '../../../contracts/dock';
import type { DropEdge } from './dock-drag-context';

/** The "enter" boundary — crossing past this from center is what first classifies the pointer as being over an edge. */
const ENTER_THRESHOLD = 0.25;
/** The "leave" boundary — once already on an edge, the pointer must cross back further than ENTER_THRESHOLD before it's reclassified — real hysteresis (R2.1 §2E), not a rounding accident, so the snap target doesn't flicker when the cursor sits near a boundary. */
const EXIT_THRESHOLD = 0.32;

/**
 * Pure geometry — which of the 5 zones a point falls into within a rect,
 * as a fraction of its box. `previousEdge` (the last edge computed for
 * THIS SAME target on this same drag) makes the classification sticky:
 * near a boundary, the result favors staying where it already was rather
 * than flipping on a sub-pixel wobble. Independently unit-tested.
 */
export function edgeFromPointer(
  rect: { left: number; top: number; width: number; height: number },
  clientX: number,
  clientY: number,
  previousEdge: DropEdge | null = null,
): DropEdge {
  const x = (clientX - rect.left) / rect.width;
  const y = (clientY - rect.top) / rect.height;

  const leftT = previousEdge === 'left' ? EXIT_THRESHOLD : ENTER_THRESHOLD;
  const rightT = previousEdge === 'right' ? EXIT_THRESHOLD : ENTER_THRESHOLD;
  const topT = previousEdge === 'top' ? EXIT_THRESHOLD : ENTER_THRESHOLD;
  const bottomT = previousEdge === 'bottom' ? EXIT_THRESHOLD : ENTER_THRESHOLD;

  if (x < leftT) return 'left';
  if (x > 1 - rightT) return 'right';
  if (y < topT) return 'top';
  if (y > 1 - bottomT) return 'bottom';
  return 'center';
}

/** Finds the closest `[data-dock-tab-index]` child of `container` by X distance to `clientX` — the strip-container fallback path above. */
function nearestTabIndex(container: HTMLElement, clientX: number): number | null {
  const tabs = [...container.querySelectorAll<HTMLElement>('[data-dock-tab-index]')];
  if (tabs.length === 0) return null;
  let best: { index: number; distance: number } | null = null;
  for (const tab of tabs) {
    const rect = tab.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const distance = Math.abs(clientX - center);
    const index = Number(tab.getAttribute('data-dock-tab-index'));
    if (!best || distance < best.distance) best = { index, distance };
  }
  return best?.index ?? null;
}

export type DockHitResult =
  | { readonly kind: 'tab'; readonly zone: DockZoneId; readonly stackId: string; readonly index: number }
  | { readonly kind: 'leaf'; readonly zone: DockZoneId; readonly leafId: string; readonly edge: DropEdge }
  | { readonly kind: 'empty-zone'; readonly zone: DockZoneId };

/**
 * Real DOM hit-testing under the pointer (Interaction & UX Systems
 * Remediation R2 §12/§13) — the pointer-events replacement for what
 * HTML5 DnD's native `dragover` target used to give for free. Every
 * dockable surface marks itself with `data-dock-zone` PLUS one of 3
 * further attributes (tab button: `data-dock-tab-stack`/
 * `data-dock-tab-index`; leaf body: `data-dock-leaf-body`; empty-zone
 * placeholder: `data-dock-empty-zone`) — see LayoutNodeRenderer.tsx /
 * DockZonePanel.tsx / StudioDockWorkspace.tsx. The zone travels WITH the
 * hit result (not looked up separately) because a drop target's zone is
 * only known by whatever rendered it — a dragged panel's source element
 * has no way to know it otherwise. Tab targets take priority over the
 * leaf body they're nested inside (a drop ON a tab means reorder; a drop
 * on the body means split/join). `previousEdge` is only meaningful when
 * `previousLeafId` matches the leaf under the pointer right now — see
 * `edgeFromPointer`'s hysteresis.
 */
export function hitTestDockTarget(
  clientX: number,
  clientY: number,
  previousLeafId: string | null = null,
  previousEdge: DropEdge | null = null,
): DockHitResult | null {
  const el = document.elementFromPoint(clientX, clientY);
  if (!el) return null;

  const tabEl = el.closest<HTMLElement>('[data-dock-tab-stack]');
  if (tabEl) {
    const stackId = tabEl.getAttribute('data-dock-tab-stack');
    const zone = tabEl.getAttribute('data-dock-zone') as DockZoneId | null;
    const indexAttr = tabEl.getAttribute('data-dock-tab-index');
    if (stackId && zone) {
      if (indexAttr !== null) {
        return { kind: 'tab', zone, stackId, index: Number(indexAttr) };
      }
      // Landed on the STRIP container itself (its padding, or the gap
      // between two tab buttons) rather than precisely on one button —
      // a real, common case with any real pointer input, not just
      // automation: tabs sit only 2px apart, and a fast or slightly
      // imprecise drop easily lands between them. Falling through to
      // `null` here would silently drop the whole gesture (confirmed
      // live during R2.1 verification — a genuine bug, not a tuning
      // nitpick). Resolve to the nearest tab by X instead, so "drop
      // near this strip" always means "reorder here", never "nothing
      // happened".
      const nearest = nearestTabIndex(tabEl, clientX);
      if (nearest !== null) return { kind: 'tab', zone, stackId, index: nearest };
    }
  }

  const emptyZoneEl = el.closest<HTMLElement>('[data-dock-empty-zone]');
  if (emptyZoneEl) {
    const zone = emptyZoneEl.getAttribute('data-dock-empty-zone') as DockZoneId | null;
    if (zone) return { kind: 'empty-zone', zone };
  }

  const leafEl = el.closest<HTMLElement>('[data-dock-leaf-body]');
  if (leafEl) {
    const leafId = leafEl.getAttribute('data-dock-leaf-body');
    const zone = leafEl.getAttribute('data-dock-zone') as DockZoneId | null;
    if (leafId && zone) {
      const rect = leafEl.getBoundingClientRect();
      const sticky = previousLeafId === leafId ? previousEdge : null;
      return { kind: 'leaf', zone, leafId, edge: edgeFromPointer(rect, clientX, clientY, sticky) };
    }
  }

  return null;
}
