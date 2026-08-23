import { TestsPanel } from '../studio/workspace/tests/TestsPanel';
import { useChatContext } from './use-chat-context';
import styles from './GlobalChatPanel.module.css';

/**
 * Gate I Workspace Infrastructure, Part P: the one dockable secondary
 * surface this slice adds, and a deliberately narrow proof of the
 * pattern — Tests is the only Workspace surface with real current data,
 * so it's the only one worth docking yet (Terminal has nothing to show
 * regardless of where it's mounted; adding a dockable Terminal panel now
 * would be exactly the "no real benefit yet" overengineering the brief
 * warns against).
 *
 * This wraps the SAME `TestsPanel` component the Workspace center tab
 * renders — not a second implementation. Both mount points share the
 * same `useTestRunsQuery(projectId)` (`['project-tests', projectId]`
 * query key), so TanStack Query's cache guarantees identical data in
 * both places — there is no second Tests truth model, only a second
 * mounting point for the one real component (exactly the
 * `GlobalChatPanel`/`StudioChatPanel` pattern already established).
 * Project comes from `useChatContext()`, same as `GlobalChatPanel` — an
 * honest empty state when no project is in context (any route other than
 * a loaded `/studio?project=...`).
 */
export function GlobalTestsPanel() {
  const context = useChatContext();

  return (
    <div className={styles.panel}>
      {context.project ? (
        <div className={styles.body}>
          <TestsPanel projectId={context.project.id} />
        </div>
      ) : (
        <div className={styles.empty}>
          <p>Тесты привязаны к проекту.</p>
          <p className={styles.emptyHint}>Откройте проект в Studio, чтобы увидеть результаты тестов.</p>
        </div>
      )}
    </div>
  );
}
