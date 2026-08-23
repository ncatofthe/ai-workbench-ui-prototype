import { useEffect } from 'react';
import { useDockLayout } from '../../app/dock/use-dock-layout';
import { LayoutNodeRenderer } from '../../app/dock/LayoutNodeRenderer';
import { findFirstTabStack } from '../../app/dock/dock-tree';
import { useShellSelection } from '../../app/use-shell-selection';
import styles from './Workspace.module.css';

/**
 * Interaction & UX Systems Remediation R2 §3/§4/§8 — the real fix for
 * the owner-confirmed R1 defect. This REPLACES the old `Workspace`/
 * `WorkspaceTabs`/`WorkspacePanel` trio (deleted — no duplicate
 * implementation left behind) as StudioShell's center content. It does
 * NOT own any panel state of its own: it renders `LayoutNodeRenderer`
 * directly against `layout.zones.center` — the EXACT SAME component and
 * EXACT SAME global dock state (`useDockLayout()`) that left/right/
 * bottom already use for Chat. Dragging Terminal from here into the
 * right zone (where Chat lives) and vice versa is the SAME `DOCK_PANEL`
 * reducer action either way — one unified tree, not two systems that
 * happen to look similar.
 *
 * If `center` is empty (a freshly-migrated user, or a user who dragged
 * every panel out of it), `seedCenterIfEmpty()` fills it with the real
 * default Studio composition (`defaultCenterZone()` in dock-presets.ts)
 * — the same one a fresh install starts with — so center is never
 * actually blank in practice.
 */
export function StudioDockWorkspace() {
  const { layout, seedCenterIfEmpty } = useDockLayout();
  const { publish } = useShellSelection();
  const center = layout.zones.center;

  useEffect(() => {
    if (center.root === null) seedCenterIfEmpty();
  }, [center.root, seedCenterIfEmpty]);

  // The real, structured `workspaceSurface` fact ChatContextEnvelope
  // reports — derived from whichever panel is active in the FIRST tab
  // stack found in center's tree (depth-first). Multiple leaves can be
  // visible after the user splits center; this reports the primary one,
  // a disclosed simplification (see remediation report) rather than an
  // ambiguous multi-value signal Chat's context envelope has no shape for.
  useEffect(() => {
    const primary = findFirstTabStack(center.root);
    publish({ workspaceSurface: primary?.activePanelId });
  }, [center.root, publish]);

  if (!center.root) return <div className={styles.workspace} />;

  return (
    <div className={styles.workspace}>
      <LayoutNodeRenderer node={center.root} zone="center" />
    </div>
  );
}
