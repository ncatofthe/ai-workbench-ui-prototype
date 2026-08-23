import { ArtifactsPanel } from '../studio/workspace/artifacts/ArtifactsPanel';
import styles from './GlobalChatPanel.module.css';

/** Interaction & UX Systems Remediation R2 §3 — same reasoning as GlobalTerminalPanel.tsx. */
export function GlobalArtifactsPanel() {
  return (
    <div className={styles.panel}>
      <div className={styles.body}>
        <ArtifactsPanel />
      </div>
    </div>
  );
}
