import { createContext, useContext } from 'react';
import type { DockablePanelId, LayoutNodeId } from '../../../contracts/dock';

export type DropEdge = 'left' | 'right' | 'top' | 'bottom' | 'center';

export interface DockHoverTarget {
  /** A leaf's LayoutNodeId, OR a zone id string prefixed `zone:` for an empty-zone drop placeholder (see LayoutNodeRenderer.tsx / DockZonePanel.tsx). */
  readonly targetKey: string;
  readonly edge: DropEdge | null;
}

export interface DockDragState {
  readonly panelId: DockablePanelId;
  readonly panelTitle: string;
  readonly sourceStackId: LayoutNodeId;
  readonly hover: DockHoverTarget | null;
  /** Live viewport position of the pointer — drives the drag ghost (Interaction & UX Systems Remediation R2.1 §2C). */
  readonly pointer: { readonly x: number; readonly y: number };
}

/**
 * Interaction & UX Systems Remediation R2 — replaces R1's native HTML5
 * Drag and Drop with a Pointer-Events-based custom drag (see
 * use-panel-drag-source.ts). Centralized here (not per-leaf local state)
 * because the leaf that OWNS the pointer capture during a drag (the tab/
 * header being dragged) is a different React element than whichever leaf
 * is currently being hovered — the hovered leaf needs to read `hover` to
 * render its own live drop-zone overlay, and DockManager renders the
 * drag ghost off `pointer`. Kept as plain `useState` in DockManager.tsx,
 * deliberately NOT routed through the dock reducer/localStorage — this
 * is transient interaction state, not persisted view state.
 */
export interface DockDragValue {
  readonly dragState: DockDragState | null;
  readonly startDrag: (panelId: DockablePanelId, panelTitle: string, sourceStackId: LayoutNodeId, pointer: { x: number; y: number }) => void;
  readonly updateDrag: (pointer: { x: number; y: number }, hover: DockHoverTarget | null) => void;
  readonly endDrag: () => void;
}

export const DockDragContext = createContext<DockDragValue>({
  dragState: null,
  startDrag: () => {},
  updateDrag: () => {},
  endDrag: () => {},
});

export function useDockDrag(): DockDragValue {
  return useContext(DockDragContext);
}
