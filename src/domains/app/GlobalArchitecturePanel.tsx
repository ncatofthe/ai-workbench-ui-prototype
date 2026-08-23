import { ArchitecturePanel } from '../studio/workspace/architecture/ArchitecturePanel';
import styles from './GlobalChatPanel.module.css';

/** Interaction & UX Systems Remediation R2 §3 — same reasoning as GlobalTerminalPanel.tsx: no project-specific props, no gating wrapper needed. */
export function GlobalArchitecturePanel() {
  return (
    <div className={styles.panel}>
      <div className={styles.body}>
        <ArchitecturePanel />
      </div>
    </div>
  );
}
