import { useEffect, useState } from 'react';
import { useTestRunsQuery } from './useTestRunsQuery';
import { TestRunRow } from './TestRunRow';
import { useShellSelection } from '../../../app/use-shell-selection';
import { useStudioPanelBridge } from '../../use-studio-panel-bridge';
import { usePanelSizeClass } from '../../../app/use-panel-size-class';
import styles from './TestsPanel.module.css';

export interface TestsPanelProps {
  projectId: string;
}

/**
 * Workspace → Tests (UI-10). Presentation-only over TestRunView — no real
 * terminal/test-runner integration. `isSuccess`-gated (not `isLoading`)
 * so this can never claim "нет тестов" during a transient pending state
 * — see UI-6 report §14 for why that distinction matters.
 *
 * Gate I Workspace Infrastructure, Part N/O: the one real Workspace
 * selection this slice adds — expanding a row publishes
 * `selectedEntity:{kind:'test', id}` (same `publish()` pattern
 * `AgentFlowBand` already uses), and this panel is the live consumer of
 * `OpenSurfaceRequest{kind:'test'}` (a future Chat "открой упавший тест"
 * would target this).
 */
export function TestsPanel({ projectId }: TestsPanelProps) {
  const query = useTestRunsQuery(projectId);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { publish } = useShellSelection();
  const { openSurfaceRequest, consumeOpenSurface } = useStudioPanelBridge();
  const [sizeRef, sizeClass] = usePanelSizeClass<HTMLDivElement>();

  useEffect(() => {
    if (!openSurfaceRequest || openSurfaceRequest.kind !== 'test' || !query.data) return;
    const run = query.data.find((entry) => entry.id === openSurfaceRequest.id);
    if (run) setExpandedId(run.id);
    consumeOpenSurface();
  }, [openSurfaceRequest, query.data, consumeOpenSurface]);

  useEffect(() => {
    const expanded = query.data?.find((run) => run.id === expandedId);
    publish({
      selectedEntity: expanded ? { kind: 'test', id: expanded.id, label: expanded.title } : undefined,
      visibleInspector: expanded ? 'test-detail' : undefined,
    });
  }, [expandedId, query.data, publish]);

  return (
    <div ref={sizeRef} className={styles.panel} data-panel-width={sizeClass.width}>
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
