import { useState } from 'react';
import { useTestRunsQuery } from './useTestRunsQuery';
import { TestRunRow } from './TestRunRow';
import styles from './TestsPanel.module.css';

export interface TestsPanelProps {
  projectId: string;
}

/**
 * Workspace → Tests (UI-10). Presentation-only over TestRunView — no real
 * terminal/test-runner integration. `isSuccess`-gated (not `isLoading`)
 * so this can never claim "нет тестов" during a transient pending state
 * — see UI-6 report §14 for why that distinction matters.
 */
export function TestsPanel({ projectId }: TestsPanelProps) {
  const query = useTestRunsQuery(projectId);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className={styles.panel}>
      {query.isError && (
        <div className={styles.errorNotice} role="alert">
          <span>Не удалось загрузить результаты тестов.</span>
          <button type="button" className={styles.retry} onClick={() => query.refetch()}>
            Повторить
          </button>
        </div>
      )}

      {!query.isError && !query.isSuccess && <p className={styles.note}>Загрузка…</p>}

      {!query.isError && query.isSuccess && query.data.length === 0 && <p className={styles.note}>Результатов тестов пока нет.</p>}

      {!query.isError && query.isSuccess && query.data.length > 0 && (
        <div className={styles.list}>
          {query.data.map((run) => (
            <TestRunRow
              key={run.id}
              run={run}
              expanded={expandedId === run.id}
              onToggle={() => setExpandedId((current) => (current === run.id ? null : run.id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
