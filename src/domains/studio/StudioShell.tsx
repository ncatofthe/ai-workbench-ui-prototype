import type { StudioProjectView } from '../../view-models/StudioProjectView';
import { ProjectPulse } from './ProjectPulse';
import { StudioDockWorkspace } from './workspace/StudioDockWorkspace';
import { AgentFlowBand } from './agents/AgentFlowBand';
import { FlightRecorderBand } from './FlightRecorderBand';
import styles from './StudioShell.module.css';

export interface StudioShellProps {
  project: StudioProjectView;
}

/**
 * Gate I Final App Shell: Chat left StudioShell entirely — it's now a
 * globally dockable panel owned by AppShell/DockManager (see
 * domains/app/GlobalChatPanel.tsx, dock/DockManager.tsx). StudioShell is
 * just another DockManager CENTER consumer now, not a second shell with
 * its own Chat ownership — see GATE_I_FINAL_APP_SHELL_DOCKING_CHAT_v1.md
 * §1. `StudioPanelBridgeProvider` moved up to AppShell for the same
 * reason (Chat and Studio's Agent Inspector must share one bridge
 * instance regardless of where either currently renders).
 *
 * Remaining layout: Project Pulse | Workspace (top row, 2 columns — was
 * 3 with Chat), Agent Flow band, Flight Recorder band below. NAV is the
 * existing GlobalSidebar, one level up in AppShell.
 *
 * Owner Inbox / Review Queue / Evidence / Risks (UI-5..UI-9) remain
 * FUTURE slots, unmounted here — unchanged from the Studio Shell
 * Foundation pass. Workbench Assistant is now real again, but as a
 * *global* dockable panel (GlobalAssistantPanel), not a Studio Rail
 * section — it is not re-added to this component.
 */
export function StudioShell({ project }: StudioShellProps) {
  return (
    <div className={styles.studioShell}>
      <aside className={styles.pulse} aria-label="Project Pulse">
        <ProjectPulse project={project} />
      </aside>

      <section className={styles.workspace} aria-label="Workspace">
        <StudioDockWorkspace />
      </section>

      <div className={styles.agentFlow}>
        <AgentFlowBand projectId={project.id} />
      </div>

      <div className={styles.flightRecorder}>
        <FlightRecorderBand />
      </div>
    </div>
  );
}
