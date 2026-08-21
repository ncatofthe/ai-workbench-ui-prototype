import type { StudioProjectView } from '../../view-models/StudioProjectView';
import { ProjectPulse } from './ProjectPulse';
import { ControlRail } from './ControlRail';
import { TimelineShell } from './TimelineShell';
import { Workspace } from './workspace/Workspace';
import { StudioPanelBridgeProvider } from './StudioPanelBridgeProvider';
import styles from './StudioShell.module.css';

export interface StudioShellProps {
  project: StudioProjectView;
}

/**
 * Pure composition: Project Pulse | Workspace | Control Rail, Timeline
 * below. Density behavior lives entirely in StudioShell.module.css via
 * the ancestor `data-density` attribute AppShell already sets — no JS
 * density branching here. StudioPanelBridgeProvider is keyed by project
 * id so switching projects never leaks one project's Discuss draft /
 * open-decision signal into another's.
 */
export function StudioShell({ project }: StudioShellProps) {
  return (
    <StudioPanelBridgeProvider key={project.id}>
      <div className={styles.studioShell}>
        <aside className={styles.pulse} aria-label="Project Pulse">
          <ProjectPulse project={project} />
        </aside>

        <section className={styles.workspace} aria-label="Workspace">
          <Workspace projectId={project.id} />
        </section>

        <aside className={styles.rail} aria-label="Control Rail">
          <ControlRail projectId={project.id} />
        </aside>

        <section className={styles.timeline} aria-label="Activity Timeline">
          <TimelineShell />
        </section>
      </div>
    </StudioPanelBridgeProvider>
  );
}
