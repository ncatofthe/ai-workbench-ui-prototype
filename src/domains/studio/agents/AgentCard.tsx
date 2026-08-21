import { Badge } from '../../../components/ui/Badge';
import { isAgentFieldAvailable } from '../../../view-models/AgentActivityView';
import type { AgentActivityView } from '../../../view-models/AgentActivityView';
import { roleColorVar, roleLabel } from './agent-role';
import { agentStatusLabel, agentStatusTone } from './agent-status';
import { reasoningLabel } from './agent-presentation';
import styles from './AgentCard.module.css';

export interface AgentCardProps {
  agent: AgentActivityView;
  onOpen: (agent: AgentActivityView) => void;
}

/**
 * An engineering card, not an avatar: Role (primary, color-coded) is the
 * dominant visual channel; status is a separate Badge with its own
 * (different) color channel — see agent-role.ts / agent-status.ts. A
 * real <button> so it's a proper Inspector trigger, not a div-onclick.
 */
export function AgentCard({ agent, onOpen }: AgentCardProps) {
  const workLabel = agent.workItem?.title ?? (isAgentFieldAvailable(agent, 'currentAction') ? agent.currentAction : undefined);

  const metaParts: string[] = [];
  if (isAgentFieldAvailable(agent, 'runtime') && agent.runtime) metaParts.push(agent.runtime);
  if (isAgentFieldAvailable(agent, 'selectedModel') && agent.selectedModel) metaParts.push(agent.selectedModel);

  // Control density only (see AgentCard.module.css) — "немного больше
  // runtime/model metadata", same AgentActivityView, no separate
  // Control-only data path.
  const extraParts: string[] = [];
  if (isAgentFieldAvailable(agent, 'attempt') && agent.attempt) extraParts.push(`Attempt #${agent.attempt}`);
  if (isAgentFieldAvailable(agent, 'reasoning') && agent.reasoning) extraParts.push(`Reasoning: ${reasoningLabel(agent.reasoning)}`);

  const accessibleName = `${agent.displayName ?? roleLabel(agent.role)}, ${agentStatusLabel(agent.status)}${
    workLabel ? `, ${workLabel}` : ''
  }`;

  return (
    <button
      type="button"
      className={styles.card}
      style={{ ['--role-color' as string]: roleColorVar(agent.role) }}
      onClick={() => onOpen(agent)}
      aria-label={accessibleName}
    >
      <div className={styles.top}>
        <span className={styles.role}>{agent.displayName ?? roleLabel(agent.role)}</span>
        <Badge tone={agentStatusTone(agent.status)}>{agentStatusLabel(agent.status)}</Badge>
      </div>

      {workLabel && <span className={styles.work}>{workLabel}</span>}

      {(metaParts.length > 0 || agent.workItem) && (
        <span className={styles.meta}>
          {metaParts.join(' · ')}
          {metaParts.length > 0 && agent.workItem && <span className={styles.metaDivider}>·</span>}
          {agent.workItem && <span className={styles.workItem}>#{agent.workItem.id}</span>}
        </span>
      )}

      {extraParts.length > 0 && <span className={styles.extra}>{extraParts.join(' · ')}</span>}
    </button>
  );
}
