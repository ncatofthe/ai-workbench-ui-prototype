import type { AgentActivityView, WorkItemRef } from '../../view-models/AgentActivityView';

/**
 * "Active work items" for Project Pulse — derived entirely from
 * AgentActivityView[] (an agent's status not in completed/idle means its
 * current WorkItem is genuinely active right now), never a separate
 * fixture or a fabricated list. Deduped by id, capped at 5 per the Gate I
 * spec's "3–5 активных WorkItems" — if fewer than 3 exist, that's an
 * honest smaller list, never padded.
 */
export function activeWorkItems(agents: readonly AgentActivityView[]): WorkItemRef[] {
  const seen = new Set<string>();
  const items: WorkItemRef[] = [];
  for (const agent of agents) {
    if (agent.status === 'completed' || agent.status === 'idle') continue;
    if (!agent.workItem || seen.has(agent.workItem.id)) continue;
    seen.add(agent.workItem.id);
    items.push(agent.workItem);
    if (items.length === 5) break;
  }
  return items;
}
