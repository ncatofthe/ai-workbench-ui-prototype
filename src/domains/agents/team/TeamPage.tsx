import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAgentRosterQuery } from '../useAgentRosterQuery';
import { filterRoster, sortRosterByActivity } from '../agent-roster-selectors';
import type { RosterRoleFilter, RosterStatusFilter } from '../agent-roster-selectors';
import { TeamToolbar } from './TeamToolbar';
import { TeamRow } from './TeamRow';
import { TeamSkeleton } from './TeamSkeleton';
import { AgentInspectorContent } from '../../studio/agents/AgentInspector';
import { Drawer } from '../../../components/ui/Drawer';
import { UnavailableNotice } from '../../../components/ui/UnavailableNotice';
import { Button } from '../../../components/ui/Button';
import buttonStyles from '../../../components/ui/Button.module.css';
import { useShellSelection } from '../../app/use-shell-selection';
import { roleLabel } from '../../studio/agents/agent-role';
import type { AgentRosterEntryView } from '../../../view-models/AgentRosterEntryView';
import styles from './TeamPage.module.css';

/**
 * The global roster — real data (see WorkbenchDataSource.listAgentRoster),
 * project-scoped Agent Flow cards viewed together rather than a second
 * truth source. Clicking a row reuses AgentInspectorContent unchanged
 * (Gate I Core Product Screens, Part F: "do not duplicate Agent Inspector
 * logic").
 */
export function TeamPage() {
  const { data: roster, isLoading, isError, refetch } = useAgentRosterQuery();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<RosterStatusFilter>('all');
  const [roleFilter, setRoleFilter] = useState<RosterRoleFilter>('all');
  const [selectedAgent, setSelectedAgent] = useState<AgentRosterEntryView | null>(null);
  const { publish } = useShellSelection();

  const visible = useMemo(() => {
    if (!roster) return [];
    return sortRosterByActivity(filterRoster(roster, search, statusFilter, roleFilter));
  }, [roster, search, statusFilter, roleFilter]);

  useEffect(() => {
    publish({
      selectedEntity: selectedAgent
        ? { kind: 'agent', id: selectedAgent.id, label: selectedAgent.displayName ?? roleLabel(selectedAgent.role) }
        : undefined,
      visibleInspector: selectedAgent ? 'agent-inspector' : undefined,
    });
  }, [selectedAgent, publish]);

  return (
    <div className={styles.page}>
      <TeamToolbar
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        roleFilter={roleFilter}
        onRoleFilterChange={setRoleFilter}
      />

      {isError && (
        <div className={styles.errorBlock} role="alert">
          <UnavailableNotice title="Не удалось загрузить команду" description="Источник данных сейчас недоступен." />
          <Button variant="secondary" onClick={() => refetch()}>
            Повторить
          </Button>
        </div>
      )}

      {!isError && isLoading && <TeamSkeleton />}

      {!isError && !isLoading && roster && roster.length === 0 && (
        <UnavailableNotice title="Команда ещё не сформирована" description="Ни в одном проекте пока нет назначенных агентов." />
      )}

      {!isError && !isLoading && roster && roster.length > 0 && visible.length === 0 && (
        <UnavailableNotice title="Ничего не найдено" description="Ни один агент не подходит под текущий поиск и фильтры." />
      )}

      {!isError && !isLoading && visible.length > 0 && (
        <div className={styles.list} role="table" aria-label="Команда агентов">
          <div className={styles.rowHead} role="row">
            <span role="columnheader">Роль</span>
            <span role="columnheader">Статус</span>
            <span role="columnheader">Проект / WorkItem</span>
            <span role="columnheader">Runtime · Provider · Model</span>
            <span role="columnheader">Активность</span>
          </div>
          {visible.map((agent) => (
            <TeamRow key={`${agent.projectId}-${agent.id}`} agent={agent} onOpen={setSelectedAgent} />
          ))}
        </div>
      )}

      <Drawer
        open={selectedAgent !== null}
        onClose={() => setSelectedAgent(null)}
        title={selectedAgent ? selectedAgent.displayName ?? roleLabel(selectedAgent.role) : 'Agent'}
      >
        {selectedAgent && (
          <div className={styles.inspectorMeta}>
            <span className={styles.inspectorProject}>{selectedAgent.projectName}</span>
            <AgentInspectorContent agent={selectedAgent} />
            <Link
              to={`/studio?project=${selectedAgent.projectId}`}
              className={[buttonStyles.button, buttonStyles.ghost].join(' ')}
            >
              Открыть в Studio →
            </Link>
          </div>
        )}
      </Drawer>
    </div>
  );
}
