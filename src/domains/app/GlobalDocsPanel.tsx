import { DocsPanel } from '../studio/workspace/docs/DocsPanel';
import styles from './GlobalChatPanel.module.css';

/** Interaction & UX Systems Remediation R2 §3 — same reasoning as GlobalTerminalPanel.tsx. */
export function GlobalDocsPanel() {
  return (
    <div className={styles.panel}>
      <div className={styles.body}>
        <DocsPanel />
      </div>
    </div>
  );
}
