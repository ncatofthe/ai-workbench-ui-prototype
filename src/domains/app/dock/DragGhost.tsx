import { useDockDrag } from './dock-drag-context';
import styles from './DragGhost.module.css';

/**
 * Interaction & UX Systems Remediation R2.1 §2C — a compact label
 * following the pointer during a drag, not a fake window/thumbnail of
 * the panel's content. Offset from the actual cursor position so it
 * never sits directly under the pointer (which would obscure the drop
 * target it's trying to show). Purely derived from `DockDragContext`'s
 * `pointer`/`panelTitle` — no state of its own, nothing persists once
 * the drag ends (`dragState` becomes `null` and this renders nothing).
 */
export function DragGhost() {
  const { dragState } = useDockDrag();
  if (!dragState) return null;

  return (
    <div className={styles.ghost} style={{ transform: `translate(${dragState.pointer.x + 14}px, ${dragState.pointer.y + 18}px)` }} aria-hidden="true">
      {dragState.panelTitle}
    </div>
  );
}
