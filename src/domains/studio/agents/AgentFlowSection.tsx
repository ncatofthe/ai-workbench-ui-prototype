import { useEffect, useState } from 'react';
import { Drawer } from '../../../components/ui/Drawer';
import type { AgentActivityView } from '../../../view-models/AgentActivityView';
import { useStudioPanelBridge } from '../use-studio-panel-bridge';
import { useProjectAgentsQuery } from './useProjectAgentsQuery';
import { AgentCard } from './AgentCard';
import { AgentInspectorContent } from './AgentInspector';
import { roleLabel } from './agent-role';
import styles from './AgentFlowSection.module.css';

export interface AgentFlowSectionProps {
  projectId: string;
}

/**
 * Project Team / Agent Flow — the Control Rail's first, now-real section
 * (see UI-4 spec). Data flows StudioPage's project id →
 * useProjectAgentsQuery → WorkbenchDataSource.listProjectAgents →
 * AgentActivityView[]; this component never imports mocks directly.
 */
export function AgentFlowSection({ projectId }: AgentFlowSectionProps) {
  const query = useProjectAgentsQuery(projectId);
  const [selectedAgent, setSelectedAgent] = useState<AgentActivityView | null>(null);
  const { openSurfaceRequest, consumeOpenSurface } = useStudioPanelBridge();

  // Workbench Assistant's "[Open X agent]" source link → this same real
  // Inspector Drawer, never a duplicate agent-detail view inside Assistant.
  // Gate I: generic OpenSurfaceRequest (contracts/open-surface.ts) — this
  // component only reacts to `kind: 'agent'` requests, same as before.
  useEffect(() => {
    if (!openSurfaceRequest || openSurfaceRequest.kind !== 'agent' || !query.data) return;
    const agent = query.data.find((entry) => entry.id === openSurfaceRequest.id);
    if (agent) setSelectedAgent(agent);
    consumeOpenSurface();
  }, [openSurfaceRequest, query.data, consumeOpenSurface]);

  return (
    <>
      {query.isError && (
        <div className={styles.errorNotice} role="alert">
          <span className={styles.errorText}>Не удалось загрузить команду.</span>
          <button type="button" className={styles.retry} onClick={() => query.refetch()}>
            Повторить
          </button>
        </div>
      )}

      {!query.isError && query.isLoading && (
        <div className={styles.list} aria-hidden="true">
          <div className={styles.skeletonCard} />
          <div className={styles.skeletonCard} />
        </div>
      )}

      {!query.isError && !query.isLoading && query.data && query.data.length === 0 && (
        <p className={styles.empty}>Команда ещё не сформирована.</p>
      )}

      {!query.isError && !query.isLoading && query.data && query.data.length > 0 && (
        <div className={styles.list}>
          {query.data.map((agent) => (
            <AgentCard key={agent.id} agent={agent} onOpen={setSelectedAgent} />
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
    </>
  );
}
