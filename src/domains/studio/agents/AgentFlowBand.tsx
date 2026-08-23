import { useEffect, useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Drawer } from '../../../components/ui/Drawer';
import { isAgentFieldAvailable } from '../../../view-models/AgentActivityView';
import type { AgentActivityView } from '../../../view-models/AgentActivityView';
import { useStudioPanelBridge } from '../use-studio-panel-bridge';
import { useShellSelection } from '../../app/use-shell-selection';
import { useProjectAgentsQuery } from './useProjectAgentsQuery';
import { roleColorVar, roleLabel } from './agent-role';
import { agentStatusLabel, agentStatusTone } from './agent-status';
import { AgentInspectorContent } from './AgentInspector';
import styles from './AgentFlowBand.module.css';

export interface AgentFlowBandProps {
  projectId: string;
}

/**
 * Gate I Studio Shell — Agent Flow promoted from a Control Rail sub-
 * section (UI-4..UI-9) to its own full-width band under the top row (see
 * GATE_I_STUDIO_SHELL_FOUNDATION_v1.md §"New Layout"). Cards stay a
 * compact summary; clicking one opens the same AgentInspectorContent
 * Drawer built in UI-4 for the full runtime/provider/model/cost detail —
 * "richer Agent Flow" in Control density is that same Drawer, not a
 * duplicated data path (Gate I spec §3).
 *
 * Also the live consumer of the generic `OpenSurfaceRequest{kind:'agent'}`
 * seam (Gate I UI Architecture Contract Block, Part J,
 * contracts/open-surface.ts) — any future caller (Chat, a re-mounted
 * Workbench Assistant, Risks) can open an agent's Inspector from here
 * without knowing Agent Flow is a full-width band today rather than a
 * rail section.
 */
export function AgentFlowBand({ projectId }: AgentFlowBandProps) {
  const query = useProjectAgentsQuery(projectId);
  const [selectedAgent, setSelectedAgent] = useState<AgentActivityView | null>(null);
  const { openSurfaceRequest, consumeOpenSurface } = useStudioPanelBridge();
  const { publish } = useShellSelection();

  useEffect(() => {
    if (!openSurfaceRequest || openSurfaceRequest.kind !== 'agent' || !query.data) return;
    const agent = query.data.find((entry) => entry.id === openSurfaceRequest.id);
    if (agent) setSelectedAgent(agent);
    consumeOpenSurface();
  }, [openSurfaceRequest, query.data, consumeOpenSurface]);

  // Gate I §Part F: a REAL selection model exists here (unlike the
  // top-level /agents page, which has none — see contracts/surface-
  // catalog.ts's `resource-agents-page` entry) — publish it honestly.
  useEffect(() => {
    publish({
      selectedEntity: selectedAgent
        ? { kind: 'agent', id: selectedAgent.id, label: selectedAgent.displayName ?? roleLabel(selectedAgent.role) }
        : undefined,
      visibleInspector: selectedAgent ? 'agent-inspector' : undefined,
    });
  }, [selectedAgent, publish]);

  return (
    <section className={styles.band} aria-label="Agent Flow">
      <h2 className={styles.heading}>Agent Flow</h2>

      {query.isError && (
        <div className={styles.errorNotice} role="alert">
          <span>Не удалось загрузить команду.</span>
          <button type="button" className={styles.retry} onClick={() => query.refetch()}>
            Повторить
          </button>
        </div>
      )}

      {!query.isError && !query.isSuccess && (
        <div className={styles.list} aria-hidden="true">
          <div className={styles.skeletonCard} />
          <div className={styles.skeletonCard} />
        </div>
      )}

      {!query.isError && query.isSuccess && query.data.length === 0 && (
        <p className={styles.empty}>Команда ещё не сформирована.</p>
      )}

      {!query.isError && query.isSuccess && query.data.length > 0 && (
        <div className={styles.list}>
          {query.data.map((agent) => (
            <AgentFlowCard key={agent.id} agent={agent} onOpen={setSelectedAgent} />
          ))}
        </div>
      )}

      <Drawer
        open={selectedAgent !== null}
        onClose={() => setSelectedAgent(null)}
        title={selectedAgent ? selectedAgent.displayName ?? roleLabel(selectedAgent.role) : 'Agent'}
      >
        {selectedAgent && <AgentInspectorContent agent={selectedAgent} />}
      </Drawer>
    </section>
  );
}

function AgentFlowCard({ agent, onOpen }: { agent: AgentActivityView; onOpen: (agent: AgentActivityView) => void }) {
  const label = agent.displayName ?? roleLabel(agent.role);
  const work = agent.workItem?.title ?? (isAgentFieldAvailable(agent, 'currentAction') ? agent.currentAction : undefined);
  const workLog = isAgentFieldAvailable(agent, 'workLog') ? agent.workLog : undefined;
  const showWaitingHonestGap = agent.status === 'waiting' && !workLog?.blocker;

  const secondaryParts: string[] = [];
  if (isAgentFieldAvailable(agent, 'runtime') && agent.runtime) secondaryParts.push(agent.runtime);
  if (isAgentFieldAvailable(agent, 'provider') && agent.provider) secondaryParts.push(agent.provider);
  const model = (isAgentFieldAvailable(agent, 'resolvedModel') && agent.resolvedModel) || (isAgentFieldAvailable(agent, 'selectedModel') && agent.selectedModel);
  if (model) secondaryParts.push(model);

  const accessibleName = `${label}, ${agentStatusLabel(agent.status)}${work ? `, ${work}` : ''}`;

  return (
    <button type="button" className={styles.card} style={{ ['--role-color' as string]: roleColorVar(agent.role) }} onClick={() => onOpen(agent)} aria-label={accessibleName}>
      <div className={styles.top}>
        <span className={styles.role}>{label}</span>
        <Badge tone={agentStatusTone(agent.status)}>{agentStatusLabel(agent.status)}</Badge>
      </div>

      {agent.workItem && (
        <span className={styles.workItem}>
          #{agent.workItem.id} {agent.workItem.title}
        </span>
      )}

      {workLog?.currentStep && <p className={styles.currentStep}>{workLog.currentStep}</p>}

      {workLog?.recentActions && workLog.recentActions.length > 0 && (
        <ul className={styles.recentActions}>
          {workLog.recentActions.slice(0, 3).map((action) => (
            <li key={action}>{action}</li>
          ))}
        </ul>
      )}

      {workLog?.blocker && <p className={styles.blocker}>{workLog.blocker}</p>}
      {showWaitingHonestGap && <p className={styles.waitingGap}>Причина ожидания пока недоступна в текущей projection.</p>}
      {workLog?.explanation && <p className={styles.explanation}>{workLog.explanation}</p>}

      {secondaryParts.length > 0 && <span className={styles.secondary}>{secondaryParts.join(' · ')}</span>}

      {/* Control density only — same AgentActivityView, no separate Control data path (see AgentCard.module.css for the original pattern). */}
      {isAgentFieldAvailable(agent, 'attempt') && agent.attempt && <span className={styles.extra}>Attempt #{agent.attempt}</span>}
    </button>
  );
}
