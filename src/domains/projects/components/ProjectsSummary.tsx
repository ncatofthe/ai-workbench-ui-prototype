import type { ProjectsSummary as ProjectsSummaryData, StatusFilter } from '../project-selectors';
import styles from './ProjectsSummary.module.css';

export interface ProjectsSummaryProps {
  summary: ProjectsSummaryData;
  statusFilter: StatusFilter;
  onSelectStatus: (status: StatusFilter) => void;
}

interface StatEntry {
  key: StatusFilter;
  label: string;
  value: number;
  warn?: boolean;
}

/**
 * Derived UI aggregation over the loaded project list (see
 * project-selectors.ts::summarizeProjects) — not a separately stored
 * number. Each stat is a real control: clicking it applies the matching
 * status filter (click again to clear it).
 */
export function ProjectsSummary({ summary, statusFilter, onSelectStatus }: ProjectsSummaryProps) {
  const entries: StatEntry[] = [
    { key: 'active', label: 'Активные', value: summary.active },
    { key: 'waiting_for_owner', label: 'Ждут вас', value: summary.waitingForYou, warn: true },
    { key: 'review', label: 'На проверке', value: summary.review },
    { key: 'completed', label: 'Завершено', value: summary.completed },
  ];

  return (
    <div className={styles.summary} role="group" aria-label="Сводка по статусам">
      {entries.map((entry) => {
        const isActive = statusFilter === entry.key;
        return (
          <button
            key={entry.key}
            type="button"
            className={[styles.stat, isActive ? styles.statActive : ''].filter(Boolean).join(' ')}
            aria-pressed={isActive}
            onClick={() => onSelectStatus(isActive ? 'all' : entry.key)}
          >
            <span className={styles.label}>{entry.label}</span>
            <span className={[styles.value, entry.warn && entry.value > 0 ? styles.warningValue : ''].filter(Boolean).join(' ')}>
              {entry.value}
            </span>
          </button>
        );
      })}
    </div>
  );
}
