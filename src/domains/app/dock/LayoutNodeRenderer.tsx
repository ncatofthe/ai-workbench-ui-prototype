import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import type { DockZoneId, LayoutNode } from '../../../contracts/dock';
import { PANEL_METADATA } from '../../../contracts/dock-panels';
import { PANEL_RENDER_REGISTRY } from '../panel-registry';
import { usePreferences } from '../../../app/use-preferences';
import { useDockLayout } from './use-dock-layout';
import { useDockDrag } from './dock-drag-context';
import { usePanelDragSource } from './use-panel-drag-source';
import { MIN_SPLIT_RATIO } from './dock-tree';
import styles from './LayoutNodeRenderer.module.css';

export interface LayoutNodeRendererProps {
  readonly node: LayoutNode;
  readonly zone: DockZoneId;
}

/** R2.1 §2D — the drop overlay names the resulting layout in plain language, not just a colored rectangle. */
const DROP_EDGE_LABEL: Record<'left' | 'right' | 'top' | 'bottom' | 'center', string> = {
  left: 'Слева',
  right: 'Справа',
  top: 'Сверху',
  bottom: 'Снизу',
  center: 'Вкладка',
};

/**
 * The recursive tree renderer (Interaction & UX Systems Remediation
 * §5/§6, R2 §3/§7/§12) — a `SplitNode` renders its children in a
 * resizable flex row/column; a `TabStackNode` renders a real tab-group
 * leaf, complete with its own Pointer-Events drag source (the tab/
 * header) and drop target (the leaf body, showing a live 5-zone
 * left/right/top/bottom/center overlay while something is being dragged
 * over it — driven by the centralized `DockDragContext`, not local
 * per-leaf state, since the hovered leaf is a different component
 * instance than the one that owns the pointer capture).
 *
 * R2 correction: this renderer is no longer only ever mounted for
 * left/right/bottom. `StudioDockWorkspace.tsx` mounts the SAME component
 * for the Studio route's CENTER zone, so Code/Terminal/Preview/Tests/
 * Diff are real leaves in the exact same tree/reducer/drag-context as
 * Chat — not a separate, non-dockable tab strip. `zone` is read from
 * props and stamped onto `data-dock-zone` on every drag-relevant DOM
 * node so `dock-drag-hit-test.ts` can resolve cross-zone moves (including
 * into/out of center) correctly.
 */
export function LayoutNodeRenderer({ node, zone }: LayoutNodeRendererProps) {
  if (node.type === 'split') {
    return <SplitRenderer node={node} zone={zone} />;
  }
  return <TabStackRenderer node={node} zone={zone} />;
}

function SplitRenderer({ node, zone }: { node: Extract<LayoutNode, { type: 'split' }>; zone: DockZoneId }) {
  const { resizeSplitGutter } = useDockLayout();
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingGutter = useRef<number | null>(null);

  function handleGutterMouseDown(gutterIndex: number) {
    draggingGutter.current = gutterIndex;
    function handleMove(event: MouseEvent) {
      const gi = draggingGutter.current;
      const container = containerRef.current;
      if (gi === null || !container) return;
      const rect = container.getBoundingClientRect();
      const total = node.orientation === 'horizontal' ? rect.width : rect.height;
      if (total <= 0) return;
      const pos = node.orientation === 'horizontal' ? event.clientX - rect.left : event.clientY - rect.top;
      let cumulative = 0;
      for (let i = 0; i < gi; i += 1) cumulative += node.ratios[i];
      const targetRatioForFirst = pos / total - cumulative;
      const delta = targetRatioForFirst - node.ratios[gi];
      resizeSplitGutter(zone, node.id, gi, delta);
    }
    function handleUp() {
      draggingGutter.current = null;
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleUp);
    }
    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleUp);
  }

  function handleGutterKeyDown(gutterIndex: number, event: KeyboardEvent<HTMLDivElement>) {
    const isHorizontal = node.orientation === 'horizontal';
    const growKey = isHorizontal ? 'ArrowRight' : 'ArrowDown';
    const shrinkKey = isHorizontal ? 'ArrowLeft' : 'ArrowUp';
    if (event.key === growKey) {
      event.preventDefault();
      resizeSplitGutter(zone, node.id, gutterIndex, 0.04);
    } else if (event.key === shrinkKey) {
      event.preventDefault();
      resizeSplitGutter(zone, node.id, gutterIndex, -0.04);
    }
  }

  return (
    <div ref={containerRef} className={node.orientation === 'horizontal' ? styles.splitRow : styles.splitColumn}>
      {node.children.map((child, index) => (
        <div key={child.id} className={styles.splitChild} style={{ flex: `${node.ratios[index]} 1 0%` }}>
          <LayoutNodeRenderer node={child} zone={zone} />
          {index < node.children.length - 1 && (
            <div
              className={node.orientation === 'horizontal' ? styles.gutterVertical : styles.gutterHorizontal}
              role="separator"
              aria-orientation={node.orientation === 'horizontal' ? 'vertical' : 'horizontal'}
              aria-label="Изменить размер панелей"
              aria-valuenow={Math.round(node.ratios[index] * 100)}
              aria-valuemin={Math.round(MIN_SPLIT_RATIO * 100)}
              aria-valuemax={Math.round((1 - MIN_SPLIT_RATIO) * 100)}
              tabIndex={0}
              onMouseDown={() => handleGutterMouseDown(index)}
              onKeyDown={(event) => handleGutterKeyDown(index, event)}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function TabStackRenderer({ node, zone }: { node: Extract<LayoutNode, { type: 'tabs' }>; zone: DockZoneId }) {
  const { activateTab, maximizePanel, layout } = useDockLayout();
  const { dragState } = useDockDrag();
  const { panelSurfaceOpacity } = usePreferences();

  const activePanelId = node.activePanelId;
  const activeMeta = PANEL_METADATA[activePanelId];
  const opacity = panelSurfaceOpacity[activePanelId] ?? 1;
  const clampedOpacity = Math.max(activeMeta.minimumOpacity, opacity);

  const hover = dragState?.hover;
  const hoveringThisLeaf = hover?.targetKey === node.id;
  const otherZones = (['left', 'right', 'bottom', 'center'] as const).filter((z) => z !== zone && activeMeta.allowedZones.includes(z));

  function handleTabStripKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const index = node.panelIds.indexOf(activePanelId);
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const nextIndex = event.key === 'ArrowRight' ? (index + 1) % node.panelIds.length : (index - 1 + node.panelIds.length) % node.panelIds.length;
      activateTab(zone, node.id, node.panelIds[nextIndex]);
    }
  }

  return (
    <div className={styles.leaf} style={{ '--panel-surface-alpha': clampedOpacity } as React.CSSProperties}>
      {node.panelIds.length > 1 && (
        <div
          className={styles.tabStrip}
          role="tablist"
          aria-label="Вкладки панели"
          onKeyDown={handleTabStripKeyDown}
          data-dock-tab-stack={node.id}
          data-dock-zone={zone}
        >
          {node.panelIds.map((panelId, index) => (
            <TabHandle key={panelId} panelId={panelId} index={index} stackId={node.id} zone={zone} active={panelId === activePanelId} hovering={hover?.targetKey === node.id && hover.edge === null} />
          ))}
        </div>
      )}

      {node.panelIds.length <= 1 && <LeafHeader panelId={activePanelId} stackId={node.id} zone={zone} otherZones={otherZones} onMaximize={activeMeta.canMaximize ? () => maximizePanel(activePanelId) : undefined} />}

      <div className={styles.body} data-dock-leaf-body={node.id} data-dock-zone={zone}>
        {node.panelIds.map((panelId) => {
          const render = PANEL_RENDER_REGISTRY[panelId];
          if (!render) return null;
          return (
            <div key={panelId} hidden={panelId !== activePanelId} className={styles.panelContent}>
              {render()}
            </div>
          );
        })}
        {hoveringThisLeaf && hover?.edge && dragState && dragState.panelId !== activePanelId && (
          <div className={styles.dropOverlay} aria-hidden="true">
            <div className={[styles.dropZoneHighlight, styles[`dropZone_${hover.edge}`]].join(' ')}>
              <span className={styles.dropZoneLabel}>{DROP_EDGE_LABEL[hover.edge]}</span>
            </div>
          </div>
        )}
      </div>

      {layout.locked && <span className="visually-hidden">Раскладка заблокирована — изменения недоступны.</span>}
    </div>
  );
}

function TabHandle({
  panelId,
  index,
  stackId,
  zone,
  active,
  hovering,
}: {
  panelId: import('../../../contracts/dock').DockablePanelId;
  index: number;
  stackId: string;
  zone: DockZoneId;
  active: boolean;
  hovering: boolean;
}) {
  const { activateTab } = useDockLayout();
  const meta = PANEL_METADATA[panelId];
  const { handlers, isDraggingThis, locked } = usePanelDragSource(panelId, meta.title, stackId);

  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      className={[
        styles.tab,
        active ? styles.tabActive : '',
        hovering ? styles.tabDropTarget : '',
        isDraggingThis ? styles.dragging : '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-dock-tab-stack={stackId}
      data-dock-tab-index={index}
      data-dock-zone={zone}
      data-locked={locked || undefined}
      onClick={() => activateTab(zone, stackId, panelId)}
      {...handlers}
    >
      {meta.title}
    </button>
  );
}

function LeafHeader({
  panelId,
  stackId,
  zone,
  otherZones,
  onMaximize,
}: {
  panelId: import('../../../contracts/dock').DockablePanelId;
  stackId: string;
  zone: DockZoneId;
  otherZones: readonly DockZoneId[];
  onMaximize?: () => void;
}) {
  const { dockPanel, layout } = useDockLayout();
  const meta = PANEL_METADATA[panelId];
  const { handlers, isDraggingThis, locked } = usePanelDragSource(panelId, meta.title, stackId);
  const zoneLabel: Record<DockZoneId, string> = { left: 'Слева', right: 'Справа', center: 'Центр', bottom: 'Снизу' };

  return (
    <div
      className={[styles.header, isDraggingThis ? styles.dragging : ''].filter(Boolean).join(' ')}
      data-dock-tab-stack={stackId}
      data-dock-tab-index={0}
      data-dock-zone={zone}
      data-locked={locked || undefined}
      {...handlers}
    >
      <span className={styles.title}>{meta.title}</span>
      <div className={styles.headerActions}>
        {otherZones.length > 0 && (
          <label className={styles.moveMenu} onPointerDown={(event) => event.stopPropagation()}>
            <span className="visually-hidden">Переместить панель «{meta.title}»</span>
            <select
              value=""
              onChange={(event) => {
                const toZone = event.target.value as DockZoneId;
                if (!toZone) return;
                const targetRoot = layout.zones[toZone].root;
                dockPanel(panelId, toZone, targetRoot ? { targetNodeId: firstStackId(targetRoot), mode: 'tab' } : undefined);
              }}
            >
              <option value="">Переместить…</option>
              {otherZones.map((z) => (
                <option key={z} value={z}>
                  {zoneLabel[z]}
                </option>
              ))}
            </select>
          </label>
        )}
        {onMaximize && (
          <button type="button" className={styles.maximizeButton} onPointerDown={(event) => event.stopPropagation()} onClick={onMaximize}>
            На весь экран
          </button>
        )}
      </div>
    </div>
  );
}

function firstStackId(node: LayoutNode): string {
  if (node.type === 'tabs') return node.id;
  return firstStackId(node.children[0]);
}
