import { useEffect, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import type { DockZoneId, DockZoneStateV2 } from '../../../contracts/dock';
import { Icon } from '../../../components/icons/Icon';
import { IconButton } from '../../../components/ui/IconButton';
import { Tooltip } from '../../../components/ui/Tooltip';
import { useDockLayout } from './use-dock-layout';
import { useDockDrag } from './dock-drag-context';
import { LayoutNodeRenderer } from './LayoutNodeRenderer';
import styles from './DockZonePanel.module.css';

export interface DockZonePanelProps {
  zone: DockZoneId;
  state: DockZoneStateV2;
  orientation: 'vertical' | 'horizontal';
  containerRef: React.RefObject<HTMLElement | null>;
}

const KEYBOARD_STEP = 24;
const MIN_SIZE = 260;

/**
 * One outer dock zone's chrome — the whole-zone resize handle, collapse/
 * restore, and delegates everything INSIDE the zone to the recursive
 * `LayoutNodeRenderer`. When the zone is genuinely empty
 * (`state.root === null`) it renders a real Pointer-Events drop target
 * (`data-dock-empty-zone`, read by `dock-drag-hit-test.ts`) UNLESS no
 * drag is in progress, in which case it renders nothing at all — so a
 * panel can be dragged into a zone that doesn't currently exist.
 */
export function DockZonePanel({ zone, state, orientation, containerRef }: DockZonePanelProps) {
  const { layout, resizeZone, collapseZone, restoreZone } = useDockLayout();
  const { dragState } = useDockDrag();
  const draggingRef = useRef(false);
  const zoneRef = useRef<HTMLElement>(null);

  const size = state.size ?? 380;

  function maxSize(): number {
    const container = containerRef.current;
    if (!container) return 900;
    return orientation === 'vertical' ? container.clientWidth * 0.45 : container.clientHeight * 0.6;
  }

  useEffect(() => {
    function handleMove(event: MouseEvent) {
      if (!draggingRef.current) return;
      const rect = zoneRef.current?.getBoundingClientRect();
      if (!rect) return;
      let next: number;
      if (zone === 'right') next = rect.right - event.clientX;
      else if (zone === 'left') next = event.clientX - rect.left;
      else next = rect.bottom - event.clientY; // bottom zone, handle on top edge
      resizeZone(zone, Math.min(maxSize(), Math.max(MIN_SIZE, next)));
    }
    function handleUp() {
      draggingRef.current = false;
    }
    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleUp);
    return () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zone]);

  function handleHandleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const grow = event.key === (zone === 'left' ? 'ArrowRight' : 'ArrowLeft') || (orientation === 'horizontal' && event.key === 'ArrowUp');
    const shrink = event.key === (zone === 'left' ? 'ArrowLeft' : 'ArrowRight') || (orientation === 'horizontal' && event.key === 'ArrowDown');
    if (grow) {
      event.preventDefault();
      resizeZone(zone, Math.min(maxSize(), size + KEYBOARD_STEP));
    } else if (shrink) {
      event.preventDefault();
      resizeZone(zone, Math.max(MIN_SIZE, size - KEYBOARD_STEP));
    }
  }

  if (!state.root) {
    if (!dragState) return null;
    return (
      <div className={styles.emptyDropZone} data-dock-empty-zone={zone} aria-hidden="true">
        {ZONE_LABEL[zone]}
      </div>
    );
  }

  if (state.collapsed) {
    return (
      <aside className={styles.collapsed} aria-label={`${ZONE_LABEL[zone]} (свёрнута)`} data-zone={zone}>
        <Tooltip label="Развернуть">
          <IconButton aria-label={`Развернуть панель: ${ZONE_LABEL[zone]}`} onClick={() => restoreZone(zone)}>
            <Icon name="sidebar" />
          </IconButton>
        </Tooltip>
      </aside>
    );
  }

  const dimensionStyle = orientation === 'vertical' ? { width: size } : { height: size };

  return (
    <aside ref={zoneRef} className={styles.zone} style={dimensionStyle} aria-label={`Панель: ${ZONE_LABEL[zone]}`} data-zone={zone}>
      <div
        className={orientation === 'vertical' ? styles.handleVertical : styles.handleHorizontal}
        style={zone === 'left' ? { right: -4, left: 'auto' } : undefined}
        role="separator"
        aria-orientation={orientation === 'vertical' ? 'vertical' : 'horizontal'}
        aria-label={`Изменить размер: ${ZONE_LABEL[zone]}`}
        aria-valuenow={Math.round(size)}
        aria-valuemin={MIN_SIZE}
        aria-valuemax={Math.round(maxSize())}
        tabIndex={0}
        onMouseDown={() => {
          draggingRef.current = true;
        }}
        onKeyDown={handleHandleKeyDown}
      />

      <div className={styles.zoneBody}>
        <LayoutNodeRenderer node={state.root} zone={zone} />
      </div>

      <Tooltip label="Свернуть панель">
        <IconButton aria-label={`Свернуть панель: ${ZONE_LABEL[zone]}`} className={styles.collapseButton} onClick={() => collapseZone(zone)}>
          <Icon name="close" />
        </IconButton>
      </Tooltip>

      {layout.locked && <span className="visually-hidden">Раскладка заблокирована — изменения недоступны.</span>}
    </aside>
  );
}

const ZONE_LABEL: Record<DockZoneId, string> = { left: 'Слева', right: 'Справа', center: 'Центр', bottom: 'Снизу' };
