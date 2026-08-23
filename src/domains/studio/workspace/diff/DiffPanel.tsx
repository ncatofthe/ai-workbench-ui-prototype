import { useState } from 'react';
import { useFileChangesQuery } from './useFileChangesQuery';
import { availableFilters, filterChanges } from './diff-selectors';
import type { DiffFilter } from './diff-selectors';
import { actorLabel } from './diff-presentation';
import { FileChangeCard } from './FileChangeCard';
import { usePanelSizeClass } from '../../../app/use-panel-size-class';
import styles from './DiffPanel.module.css';

export interface DiffPanelProps {
  projectId: string;
}

function filterLabel(filter: DiffFilter): string {
  return filter === 'all' ? 'All' : actorLabel(filter);
}

/** Workspace → Diff (UI-10). Presentation-only file-change list — no real Git engine, no Take Control. */
export function DiffPanel({ projectId }: DiffPanelProps) {
  const query = useFileChangesQuery(projectId);
  const [filter, setFilter] = useState<DiffFilter>('all');
  const [sizeRef, sizeClass] = usePanelSizeClass<HTMLDivElement>();

  const filters = query.data ? availableFilters(query.data) : ['all' as const];
  const visible = query.data ? filterChanges(query.data, filter) : [];

  return (
    <div ref={sizeRef} className={styles.panel} data-panel-width={sizeClass.width}>
      {query.isError && (
        <div className={styles.errorNotice} role="alert">
          <span>Не удалось загрузить изменения.</span>
          <button type="button" className={styles.retry} onClick={() => query.refetch()}>
            Повторить
          </button>
        </div>
      )}

      {!query.isError && !query.isSuccess && <p className={styles.note}>Загрузка…</p>}

      {!query.isError && query.isSuccess && query.data.length === 0 && <p className={styles.note}>Изменений пока нет.</p>}

      {!query.isError && query.isSuccess && query.data.length > 0 && (
        <>
          {filters.length > 1 && (
            <div className={styles.filters} role="group" aria-label="Фильтр по автору">
              {filters.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={[styles.filterButton, filter === option ? styles.filterButtonActive : ''].filter(Boolean).join(' ')}
                  aria-pressed={filter === option}
                  onClick={() => setFilter(option)}
                >
                  {filterLabel(option)}
                </button>
              ))}
            </div>
          )}

          <div className={styles.list}>
            {visible.map((change) => (
              <FileChangeCard key={change.id} change={change} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
