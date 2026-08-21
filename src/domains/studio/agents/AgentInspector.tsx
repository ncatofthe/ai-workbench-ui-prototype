import { Badge } from '../../../components/ui/Badge';
import { isAgentFieldAvailable } from '../../../view-models/AgentActivityView';
import type { AgentActivityView } from '../../../view-models/AgentActivityView';
import { roleColorVar, roleLabel } from './agent-role';
import { agentStatusLabel, agentStatusTone } from './agent-status';
import { costKindLabel, formatCostAmount, reasoningLabel } from './agent-presentation';
import { routingReasonLabel } from './routing-reason';
import { formatLastActivity } from '../../projects/format';
import styles from './AgentInspector.module.css';

export interface AgentInspectorContentProps {
  agent: AgentActivityView;
}

/**
 * Pure read model — no Stop/Restart/Change Model/Force Retry actions
 * (UI-4 is observation-only). "Open WorkItem"/"Open Attempt" aren't
 * rendered at all: neither has a real destination yet anywhere in this
 * prototype, and a disabled button pointing nowhere would be worse than
 * not offering it (see UI-4 spec: "либо disabled/placeholder, либо не
 * показывать" — omission was the more honest of the two options here).
 */
export function AgentInspectorContent({ agent }: AgentInspectorContentProps) {
  const hasExecutionDetails =
    isAgentFieldAvailable(agent, 'runtime') ||
    isAgentFieldAvailable(agent, 'provider') ||
    isAgentFieldAvailable(agent, 'selectedModel') ||
    isAgentFieldAvailable(agent, 'resolvedModel') ||
    isAgentFieldAvailable(agent, 'reasoning');

  const hasAttemptDetails = isAgentFieldAvailable(agent, 'attempt') || isAgentFieldAvailable(agent, 'routingReason');

  return (
    <div style={{ ['--role-color' as string]: roleColorVar(agent.role) }}>
      <div className={styles.header}>
        <span className={styles.roleMark} aria-hidden="true" />
        <span className={styles.role}>{agent.displayName ?? roleLabel(agent.role)}</span>
        <Badge tone={agentStatusTone(agent.status)}>{agentStatusLabel(agent.status)}</Badge>
      </div>

      <div className={styles.section}>
        <span className={styles.sectionLabel}>Current Work</span>
        {agent.workItem ? (
          <div>
            <div className={styles.workTitle}>{agent.workItem.title}</div>
            <div className={styles.workId}>#{agent.workItem.id}</div>
          </div>
        ) : isAgentFieldAvailable(agent, 'currentAction') && agent.currentAction ? (
          <div className={styles.workTitle}>{agent.currentAction}</div>
        ) : (
          <Field label="Задача" value={null} />
        )}
      </div>

      {hasExecutionDetails && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Execution</span>
          <Field label="Runtime" value={isAgentFieldAvailable(agent, 'runtime') ? agent.runtime : undefined} />
          <Field label="Provider" value={isAgentFieldAvailable(agent, 'provider') ? agent.provider : undefined} />
          <Field
            label="Selected model"
            value={isAgentFieldAvailable(agent, 'selectedModel') ? agent.selectedModel : undefined}
          />
          <Field
            label="Resolved model"
            value={isAgentFieldAvailable(agent, 'resolvedModel') ? agent.resolvedModel : undefined}
          />
          <Field
            label="Reasoning"
            value={isAgentFieldAvailable(agent, 'reasoning') && agent.reasoning ? reasoningLabel(agent.reasoning) : undefined}
          />
        </div>
      )}

      {hasAttemptDetails && (
        <div className={styles.section}>
          <span className={styles.sectionLabel}>Attempt</span>
          <Field label="Attempt" value={isAgentFieldAvailable(agent, 'attempt') && agent.attempt ? `#${agent.attempt}` : undefined} />
          {isAgentFieldAvailable(agent, 'routingReason') && agent.routingReason && (
            <p className={styles.routingNote}>Why this route? {routingReasonLabel(agent.routingReason)}</p>
          )}
        </div>
      )}

      <div className={styles.section}>
        <span className={styles.sectionLabel}>Cost</span>
        {isAgentFieldAvailable(agent, 'cost') && agent.cost ? (
          agent.cost.kind === 'unknown' ? (
            <Field label="Cost" value="Неизвестно" />
          ) : (
            <div>
              <div className={styles.costKind}>{costKindLabel(agent.cost.kind)}</div>
              <div className={styles.costAmount}>{formatCostAmount(agent.cost.amount)}</div>
            </div>
          )
        ) : (
          <Field label="Cost" value={null} />
        )}
      </div>

      <div className={styles.section}>
        <Field
          label="Last activity"
          value={agent.lastActivityAt ? formatLastActivity(agent.lastActivityAt) : null}
        />
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      <span className={[styles.fieldValue, !value ? styles.fieldValueMuted : ''].filter(Boolean).join(' ')}>
        {value ?? 'Недоступно'}
      </span>
    </div>
  );
}
