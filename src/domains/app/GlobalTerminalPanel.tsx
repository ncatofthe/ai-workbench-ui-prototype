import { TerminalPanel } from '../studio/workspace/terminal/TerminalPanel';
import styles from './GlobalChatPanel.module.css';

/**
 * Interaction & UX Systems Remediation R2 §3/§4 — Terminal promoted to a
 * real, individually dockable panel (the owner's explicit reproduction
 * case: "Terminal cannot be grabbed from the main Workspace and dropped
 * below Chat"). `TerminalPanel` itself takes no project-specific props —
 * no real backend terminal/process projection exists yet, so its content
 * is an honest static "unavailable" state regardless of project/route,
 * same as it always was as a Workspace tab. No project-gating wrapper
 * needed here the way Code/Preview/Diff need one.
 */
export function GlobalTerminalPanel() {
  return (
    <div className={styles.panel}>
      <div className={styles.body}>
        <TerminalPanel />
      </div>
    </div>
  );
}
