import { Badge } from '../../../components/ui/Badge';
import { isAgentFieldAvailable } from '../../../view-models/AgentActivityView';
import type { AgentRosterEntryView } from '../../../view-models/AgentRosterEntryView';
import { roleColorVar, roleLabel } from '../../studio/agents/agent-role';
import { agentStatusLabel, agentStatusTone } from '../../studio/agents/agent-status';
import { formatLastActivity } from '../../projects/format';
import styles from './TeamPage.module.css';

export interface TeamRowProps {
  agent: AgentRosterEntryView;
  onOpen: (agent: AgentRosterEntryView) => void;
}

export function TeamRow({ agent, onOpen }: TeamRowProps) {
  const label = agent.displayName ?? roleLabel(agent.role);
  const work = agent.workItem?.title ?? (isAgentFieldAvailable(agent, 'currentAction') ? agent.currentAction : undefined);

  const executionParts: string[] = [];
  if (isAgentFieldAvailable(agent, 'runtime') && agent.runtime) executionParts.push(agent.runtime);
  if (isAgentFieldAvailable(agent, 'provider') && agent.provider) executionParts.push(agent.provider);
  const model = (isAgentFieldAvailable(agent, 'resolvedModel') && agent.resolvedModel) || (isAgentFieldAvailable(agent, 'selectedModel') && agent.selectedModel);
  if (model) executionParts.push(model);

  const accessibleName = `${label}, ${agentStatusLabel(agent.status)}, проект ${agent.projectName}`;

  return (
    <button
      type="button"
      role="row"
      className={styles.row}
      style={{ ['--role-color' as string]: roleColorVar(agent.role) }}
      onClick={() => onOpen(agent)}
      aria-label={accessibleName}
    >
      <span role="cell" className={styles.roleCell}>
        <span className={styles.roleMark} aria-hidden="true" />
        {label}
      </span>
      <span role="cell">
        <Badge tone={agentStatusTone(agent.status)}>{agentStatusLabel(agent.status)}</Badge>
      </span>
      <span role="cell" className={styles.workCell}>
        <span className={styles.projectName}>{agent.projectName}</span>
        {work && <span className={styles.workTitle}>{work}</span>}
      </span>
      <span role="cell" className={styles.executionCell}>
        {executionParts.length > 0 ? executionParts.join(' · ') : <span className={styles.muted}>Недоступно</span>}
      </span>
      <span role="cell" className={styles.muted}>
        {agent.lastActivityAt ? formatLastActivity(agent.lastActivityAt) : 'Недоступно'}
      </span>
    </button>
  );
}
