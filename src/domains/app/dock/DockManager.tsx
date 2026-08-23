import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { DockablePanelId, LayoutNodeId } from '../../../contracts/dock';
import { PANEL_METADATA } from '../../../contracts/dock-panels';
import { PANEL_RENDER_REGISTRY } from '../panel-registry';
import { useDockLayout } from './use-dock-layout';
import { DockDragContext } from './dock-drag-context';
import type { DockDragState, DockHoverTarget } from './dock-drag-context';
import { DockZonePanel } from './DockZonePanel';
import { DragGhost } from './DragGhost';
import styles from './DockManager.module.css';

export interface DockManagerProps {
  /**
   * The CENTER zone's DEFAULT content — the current route's Outlet.
   * R2: center is no longer hardcoded non-dockable (see contracts/dock.ts's
   * header for the full correction) — on the Studio route specifically,
   * this Outlet content (StudioPage → StudioShell) itself renders
   * `StudioDockWorkspace`, which mounts the SAME `LayoutNodeRenderer` this
   * file uses for left/right/bottom against `layout.zones.center`. Every
   * other route's Outlet content is unaffected and stays exactly as
   * simple as before — this prop's role doesn't change.
   */
  children: ReactNode;
}

/**
 * Gate I Final App Shell — the first real DockManager. Renders the
 * bounded VS-Code-like grid (left | center | right, bottom spanning
 * beneath all three) from `DockLayoutStateV2` (contracts/dock.ts) via
 * `useDockLayout()`. `data-studio-shell` is kept on the CENTER wrapper
 * (not this root) so Studio's Chat-width measurement code from the
 * Studio Shell Foundation pass still has the same anchor it always did.
 *
 * Interaction & UX Systems Remediation R2 §12/§13, polished R2.1 §2:
 * this is where the centralized transient drag state lives
 * (`DockDragContext`) — plain `useState`, deliberately NOT routed
 * through the dock reducer/localStorage. Escape cancels an in-progress
 * drag (a real, testable `keydown` listener, not an unverifiable native
 * HTML5 DnD browser behavior). `data-dragging` on the root drives a
 * document-wide `cursor: grabbing` while a drag is active (§2G), and
 * `<DragGhost>` renders the compact drag preview (§2C) off the same
 * state.
 *
 * R2.1 CRITICAL FIX (found via real pointer-drag verification, not
 * assumed): a currently-empty zone used to appear during a drag as a
 * normal CSS Grid child (`(hasLeft || dragState) && <div className={styles.left}>…`),
 * which changes the grid's `auto`-sized left/right column from 0 to a
 * real width the instant a drag starts — reflowing and SHIFTING the
 * entire center column sideways mid-drag. Every hit-test coordinate
 * computed before that reflow (including the drag's own first
 * `pointermove`, which is what decides whether the gesture is a "drag"
 * at all) instantly pointed at the wrong element once the layout
 * shifted — confirmed live: a real short-distance same-stack reorder
 * silently failed because the SECOND `pointermove` of the SAME gesture
 * landed on `<h1>Sochi Hotel Website</h1>` instead of the tab it started
 * over, because the whole grid had shifted underneath it between the
 * first and second `pointermove`. Empty-zone drop invitations now
 * render as `position: absolute` overlays pinned to their edge instead
 * of real grid children — they never participate in grid sizing, so
 * showing/hiding one during a drag can never move anything else.
 */
export function DockManager({ children }: DockManagerProps) {
  const { layout, restoreMaximized } = useDockLayout();
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragState, setDragState] = useState<DockDragState | null>(null);

  useEffect(() => {
    if (!dragState) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setDragState(null);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dragState]);

  if (layout.maximizedPanelId) {
    const meta = PANEL_METADATA[layout.maximizedPanelId];
    const render = PANEL_RENDER_REGISTRY[layout.maximizedPanelId];
    return (
      <div className={styles.maximized} ref={containerRef}>
        <div className={styles.maximizedHeader}>
          <span className={styles.maximizedTitle}>{meta.title}</span>
          <button type="button" className={styles.restoreButton} onClick={restoreMaximized}>
            Восстановить раскладку
          </button>
        </div>
        <div className={styles.maximizedBody}>{render?.()}</div>
      </div>
    );
  }

  const hasLeft = layout.zones.left.root !== null;
  const hasRight = layout.zones.right.root !== null;
  const hasBottom = layout.zones.bottom.root !== null;

  const dragValue = {
    dragState,
    startDrag: (panelId: DockablePanelId, panelTitle: string, sourceStackId: LayoutNodeId, pointer: { x: number; y: number }) =>
      setDragState({ panelId, panelTitle, sourceStackId, hover: null, pointer }),
    updateDrag: (pointer: { x: number; y: number }, hover: DockHoverTarget | null) =>
      setDragState((current) => (current ? { ...current, pointer, hover } : current)),
    endDrag: () => setDragState(null),
  };

  return (
    <DockDragContext.Provider value={dragValue}>
      <div
        ref={containerRef}
        className={styles.manager}
        data-has-left={hasLeft}
        data-has-right={hasRight}
        data-has-bottom={hasBottom}
        data-dragging={dragState ? 'true' : undefined}
      >
        {hasLeft && (
          <div className={styles.left}>
            <DockZonePanel zone="left" state={layout.zones.left} orientation="vertical" containerRef={containerRef} />
          </div>
        )}

        <div className={styles.center} data-studio-shell="">
          {children}
        </div>

        {hasRight && (
          <div className={styles.right}>
            <DockZonePanel zone="right" state={layout.zones.right} orientation="vertical" containerRef={containerRef} />
          </div>
        )}

        {hasBottom && (
          <div className={styles.bottom}>
            <DockZonePanel zone="bottom" state={layout.zones.bottom} orientation="horizontal" containerRef={containerRef} />
          </div>
        )}

        {!hasLeft && dragState && (
          <div className={styles.emptyOverlayLeft}>
            <DockZonePanel zone="left" state={layout.zones.left} orientation="vertical" containerRef={containerRef} />
          </div>
        )}
        {!hasRight && dragState && (
          <div className={styles.emptyOverlayRight}>
            <DockZonePanel zone="right" state={layout.zones.right} orientation="vertical" containerRef={containerRef} />
          </div>
        )}
        {!hasBottom && dragState && (
          <div className={styles.emptyOverlayBottom}>
            <DockZonePanel zone="bottom" state={layout.zones.bottom} orientation="horizontal" containerRef={containerRef} />
          </div>
        )}
      </div>
      <DragGhost />
    </DockDragContext.Provider>
  );
}
