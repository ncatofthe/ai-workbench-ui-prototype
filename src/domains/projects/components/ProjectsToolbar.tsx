import { statusLabel, STATUS_FILTER_OPTIONS } from '../project-status';
import type { StatusFilter, SortKey } from '../project-selectors';
import styles from './ProjectsToolbar.module.css';

export interface ProjectsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (value: StatusFilter) => void;
  sortKey: SortKey;
  onSortKeyChange: (value: SortKey) => void;
}

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'lastActivity', label: 'Последняя активность' },
  { value: 'name', label: 'Название' },
  { value: 'status', label: 'Статус' },
];

export function ProjectsToolbar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortKey,
  onSortKeyChange,
}: ProjectsToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <label className="visually-hidden" htmlFor="projects-search">
        Поиск проектов
      </label>
      <input
        id="projects-search"
        type="search"
        className={styles.search}
        placeholder="Искать по названию или цели…"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />

      <label className="visually-hidden" htmlFor="projects-status-filter">
        Фильтр по статусу
      </label>
      <select
        id="projects-status-filter"
        className={styles.select}
        value={statusFilter}
        onChange={(event) => onStatusFilterChange(event.target.value as StatusFilter)}
      >
        <option value="all">Все статусы</option>
        {STATUS_FILTER_OPTIONS.map((status) => (
          <option key={status} value={status}>
            {statusLabel(status)}
          </option>
        ))}
      </select>

      <label className="visually-hidden" htmlFor="projects-sort">
        Сортировка
      </label>
      <select
        id="projects-sort"
        className={styles.select}
        value={sortKey}
        onChange={(event) => onSortKeyChange(event.target.value as SortKey)}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
