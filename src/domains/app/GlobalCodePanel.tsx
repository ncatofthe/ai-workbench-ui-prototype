import { CodePanel } from '../studio/workspace/code/CodePanel';
import { useChatContext } from './use-chat-context';
import styles from './GlobalChatPanel.module.css';

/**
 * Interaction & UX Systems Remediation R2 §4 — Code promoted from a
 * Workspace-tab-only surface to a real, individually dockable panel.
 * Wraps the SAME `CodePanel` the old Workspace tab rendered — not a
 * second implementation (see contracts/dock.ts's header: "ONE surface
 * implementation, many possible positions"). Project comes from
 * `useChatContext()`, the same pattern `GlobalChatPanel`/`GlobalTestsPanel`
 * already use — an honest empty state when Code is docked somewhere
 * visible outside a loaded Studio project (e.g. dragged into the global
 * right/left/bottom chrome, which renders on every route).
 */
export function GlobalCodePanel() {
  const context = useChatContext();

  return (
    <div className={styles.panel}>
      {context.project ? (
        <div className={styles.body}>
          <CodePanel projectId={context.project.id} />
        </div>
      ) : (
        <div className={styles.empty}>
          <p>Код привязан к проекту.</p>
          <p className={styles.emptyHint}>Откройте проект в Studio, чтобы увидеть изменения по файлам.</p>
        </div>
      )}
    </div>
  );
}
