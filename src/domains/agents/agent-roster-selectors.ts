import type { AgentRole, AgentActivityStatus } from '../../view-models/AgentActivityView';
import { isAgentFieldAvailable } from '../../view-models/AgentActivityView';
import type { AgentRosterEntryView } from '../../view-models/AgentRosterEntryView';

export type RosterStatusFilter = AgentActivityStatus | 'all';
export type RosterRoleFilter = AgentRole | 'all';

export function filterRoster(
  roster: readonly AgentRosterEntryView[],
  search: string,
  status: RosterStatusFilter,
  role: RosterRoleFilter,
): AgentRosterEntryView[] {
  const term = search.trim().toLowerCase();

  return roster.filter((agent) => {
    if (status !== 'all' && agent.status !== status) return false;
    if (role !== 'all' && agent.role !== role) return false;
    if (!term) return true;
    const haystack = `${agent.displayName ?? ''} ${agent.projectName} ${agent.workItem?.title ?? ''}`.toLowerCase();
    return haystack.includes(term);
  });
}

export function sortRosterByActivity(roster: readonly AgentRosterEntryView[]): AgentRosterEntryView[] {
  const copy = [...roster];
  copy.sort((a, b) => {
    if (!a.lastActivityAt && !b.lastActivityAt) return 0;
    if (!a.lastActivityAt) return 1;
    if (!b.lastActivityAt) return -1;
    return b.lastActivityAt.localeCompare(a.lastActivityAt);
  });
  return copy;
}

/** Real, derived aggregation — never a second "role catalog" data source. */
export function countByRole(roster: readonly AgentRosterEntryView[]): Readonly<Record<AgentRole, number>> {
  const counts: Record<AgentRole, number> = { architect: 0, backend: 0, frontend: 0, qa: 0 };
  for (const agent of roster) counts[agent.role] += 1;
  return counts;
}

export interface RuntimeAggregate {
  readonly name: string;
  readonly agentCount: number;
  readonly projectNames: readonly string[];
}

/**
 * Runtimes actually observed in the current roster — never a hard-coded
 * "installed runtimes" list. If the roster only ever uses 3 runtime
 * strings, exactly 3 rows appear; nothing is invented for the sake of
 * looking like a complete catalog (Gate I Core Product Screens, Part I).
 */
export function aggregateRuntimes(roster: readonly AgentRosterEntryView[]): RuntimeAggregate[] {
  const byName = new Map<string, { agentCount: number; projectNames: Set<string> }>();

  for (const agent of roster) {
    if (!isAgentFieldAvailable(agent, 'runtime') || !agent.runtime) continue;
    const entry = byName.get(agent.runtime) ?? { agentCount: 0, projectNames: new Set<string>() };
    entry.agentCount += 1;
    entry.projectNames.add(agent.projectName);
    byName.set(agent.runtime, entry);
  }

  return [...byName.entries()]
    .map(([name, entry]) => ({ name, agentCount: entry.agentCount, projectNames: [...entry.projectNames].sort((a, b) => a.localeCompare(b, 'ru')) }))
    .sort((a, b) => b.agentCount - a.agentCount || a.name.localeCompare(b.name, 'ru'));
}
