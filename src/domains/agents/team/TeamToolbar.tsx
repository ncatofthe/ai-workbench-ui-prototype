import { AGENT_ROLES, roleLabel } from '../../studio/agents/agent-role';
import { agentStatusLabel } from '../../studio/agents/agent-status';
import type { AgentActivityStatus } from '../../../view-models/AgentActivityView';
import type { RosterRoleFilter, RosterStatusFilter } from '../agent-roster-selectors';
import styles from './TeamToolbar.module.css';

const STATUSES: readonly AgentActivityStatus[] = ['working', 'waiting', 'blocked', 'review', 'retrying', 'failed', 'completed', 'idle'];

export interface TeamToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: RosterStatusFilter;
  onStatusFilterChange: (value: RosterStatusFilter) => void;
  roleFilter: RosterRoleFilter;
  onRoleFilterChange: (value: RosterRoleFilter) => void;
}

export function TeamToolbar({ search, onSearchChange, statusFilter, onStatusFilterChange, roleFilter, onRoleFilterChange }: TeamToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <label className="visually-hidden" htmlFor="team-search">
        Поиск по команде
      </label>
      <input
        id="team-search"
        type="search"
        className={styles.search}
        placeholder="Искать по агенту, проекту или задаче…"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />

      <label className="visually-hidden" htmlFor="team-role-filter">
        Фильтр по роли
      </label>
      <select
        id="team-role-filter"
        className={styles.select}
        value={roleFilter}
        onChange={(event) => onRoleFilterChange(event.target.value as RosterRoleFilter)}
      >
        <option value="all">Все роли</option>
        {AGENT_ROLES.map((role) => (
          <option key={role} value={role}>
            {roleLabel(role)}
          </option>
        ))}
      </select>

      <label className="visually-hidden" htmlFor="team-status-filter">
        Фильтр по статусу
      </label>
      <select
        id="team-status-filter"
        className={styles.select}
        value={statusFilter}
        onChange={(event) => onStatusFilterChange(event.target.value as RosterStatusFilter)}
      >
        <option value="all">Все статусы</option>
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {agentStatusLabel(status)}
          </option>
        ))}
      </select>
    </div>
  );
}
