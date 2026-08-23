import { useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { DockablePanelId, LayoutNodeId } from '../../../contracts/dock';
import { useDockLayout } from './use-dock-layout';
import { useDockDrag } from './dock-drag-context';
import type { DropEdge } from './dock-drag-context';
import { hitTestDockTarget } from './dock-drag-hit-test';

/** Below this, a real pointer gesture reads as a click, not a drag — keeps a plain tab click reliable (§2A). */
const DRAG_THRESHOLD_PX = 4;

/**
 * The Pointer-Events drag SOURCE side (Interaction & UX Systems
 * Remediation R2 §12/§13, refined R2.1 §2/§3). Attach the returned
 * handlers to any element that should be draggable (a tab button, or a
 * single-panel leaf's header). Pointer capture keeps every subsequent
 * `pointermove`/`pointerup` routed to THIS element regardless of what's
 * visually under the cursor, so real DOM hit-testing
 * (`hitTestDockTarget`) is used to find the actual target — including
 * which ZONE it belongs to, since a cross-zone move needs that and the
 * drag source has no way to know it otherwise.
 *
 * R2.1: a locked layout refuses to even START a drag (§2H) — checked at
 * `pointerdown`, before capture, so a locked layout never enters a
 * half-started drag state. Hover computation now threads the previous
 * leaf/edge back into `hitTestDockTarget` for real hysteresis (§2E) —
 * the snap target doesn't flip on a 1px wobble near a boundary.
 *
 * Two real bugs (not hypothetical — both found live, mid-drag, during
 * R2.1 verification) made short same-stack drags unreliable and are now
 * fixed elsewhere: (1) a drop landing in the tab strip's own padding/gap
 * (tabs sit only 2px apart) used to resolve to no target at all — see
 * dock-drag-hit-test.ts's strip-container nearest-tab fallback; (2)
 * DockManager used to render an empty zone's drop invitation as a real
 * CSS Grid child the instant a drag started, which reflowed and shifted
 * the whole center column underneath the gesture already in progress —
 * see DockManager.tsx's absolute-overlay fix.
 */
export function usePanelDragSource(panelId: DockablePanelId, panelTitle: string, sourceStackId: LayoutNodeId) {
  const { dockPanel, reorderTab, layout } = useDockLayout();
  const { dragState, startDrag, updateDrag, endDrag } = useDockDrag();
  const startPos = useRef<{ x: number; y: number } | null>(null);
  const dragging = useRef(false);
  const lastHit = useRef<ReturnType<typeof hitTestDockTarget>>(null);
  const lastLeafId = useRef<string | null>(null);
  const lastEdge = useRef<DropEdge | null>(null);

  function commit() {
    const hit = lastHit.current;
    if (!hit) return;
    if (hit.kind === 'tab') {
      if (hit.stackId === sourceStackId) {
        reorderTab(hit.zone, hit.stackId, panelId, hit.index);
      } else {
        dockPanel(panelId, hit.zone, { targetNodeId: hit.stackId, mode: 'tab' });
      }
    } else if (hit.kind === 'leaf') {
      if (hit.edge === 'center') {
        dockPanel(panelId, hit.zone, { targetNodeId: hit.leafId, mode: 'tab' });
      } else {
        dockPanel(panelId, hit.zone, { targetNodeId: hit.leafId, mode: 'split', edge: hit.edge });
      }
    } else if (hit.kind === 'empty-zone') {
      dockPanel(panelId, hit.zone);
    }
  }

  function onPointerDown(event: ReactPointerEvent) {
    if (event.button !== 0 || layout.locked) return;
    startPos.current = { x: event.clientX, y: event.clientY };
    dragging.current = false;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: ReactPointerEvent) {
    if (!startPos.current) return;
    const dx = event.clientX - startPos.current.x;
    const dy = event.clientY - startPos.current.y;
    const pointer = { x: event.clientX, y: event.clientY };
    if (!dragging.current) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      dragging.current = true;
      startDrag(panelId, panelTitle, sourceStackId, pointer);
    }
    const hit = hitTestDockTarget(event.clientX, event.clientY, lastLeafId.current, lastEdge.current);
    lastHit.current = hit;
    lastLeafId.current = hit?.kind === 'leaf' ? hit.leafId : null;
    lastEdge.current = hit?.kind === 'leaf' ? hit.edge : null;
    if (hit) {
      const targetKey = hit.kind === 'tab' ? hit.stackId : hit.kind === 'leaf' ? hit.leafId : `zone:${hit.zone}`;
      const edge = hit.kind === 'leaf' ? hit.edge : null;
      updateDrag(pointer, { targetKey, edge });
    } else {
      updateDrag(pointer, null);
    }
  }

  function reset() {
    startPos.current = null;
    dragging.current = false;
    lastHit.current = null;
    lastLeafId.current = null;
    lastEdge.current = null;
  }

  function onPointerUp(event: ReactPointerEvent) {
    (event.currentTarget as Element).releasePointerCapture(event.pointerId);
    if (dragging.current) commit();
    reset();
    endDrag();
  }

  function onPointerCancel(event: ReactPointerEvent) {
    (event.currentTarget as Element).releasePointerCapture(event.pointerId);
    reset();
    endDrag();
  }

  return {
    isDraggingThis: dragState?.panelId === panelId,
    locked: layout.locked,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  };
}
