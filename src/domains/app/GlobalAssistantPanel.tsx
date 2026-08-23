import { WorkbenchAssistantSection } from '../studio/assistant/WorkbenchAssistantSection';
import { useChatContext } from './use-chat-context';
import styles from './GlobalChatPanel.module.css';

/**
 * Workbench Assistant (UI-7) mounted as a second real, globally dockable
 * panel — proving DockManager's tab-group mechanic with two genuinely
 * different, fully-working panels rather than one real panel and a
 * placeholder (Gate I §Part B: "implement enough real mechanics to prove
 * the architecture"). Same project-context boundary as GlobalChatPanel —
 * honest neutral state when no project is in context, no fabricated
 * cross-project assistant.
 */
export function GlobalAssistantPanel() {
  const context = useChatContext();

  if (!context.project) {
    return (
      <div className={styles.empty}>
        <p>Assistant привязан к проекту.</p>
        <p className={styles.emptyHint}>Откройте проект в Studio, чтобы задать вопрос.</p>
      </div>
    );
  }

  return (
    <div className={styles.assistantBody}>
      <WorkbenchAssistantSection projectId={context.project.id} />
    </div>
  );
}
