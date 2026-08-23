import { DiffPanel } from '../studio/workspace/diff/DiffPanel';
import { useChatContext } from './use-chat-context';
import styles from './GlobalChatPanel.module.css';

/** Interaction & UX Systems Remediation R2 §4 — same pattern as GlobalCodePanel.tsx. */
export function GlobalDiffPanel() {
  const context = useChatContext();

  return (
    <div className={styles.panel}>
      {context.project ? (
        <div className={styles.body}>
          <DiffPanel projectId={context.project.id} />
        </div>
      ) : (
        <div className={styles.empty}>
          <p>Diff привязан к проекту.</p>
          <p className={styles.emptyHint}>Откройте проект в Studio, чтобы увидеть изменения.</p>
        </div>
      )}
    </div>
  );
}
