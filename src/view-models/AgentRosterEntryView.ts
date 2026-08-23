import type { AgentActivityView } from './AgentActivityView';

/**
 * One agent seen across the whole portfolio, not one project — the shape
 * Agents/Team (a genuine resource-level page, unlike Studio's
 * project-scoped Agent Flow) needs. Deliberately NOT a new truth source:
 * every field below is exactly `AgentActivityView`'s own fields (same
 * `unavailableFields` honesty rules apply unchanged) plus the two facts
 * that only make sense once you're looking across projects —
 * `projectId`/`projectName`. See WorkbenchDataSource.listAgentRoster for
 * how this is assembled (real per-project data, reorganized globally —
 * never fabricated).
 */
export interface AgentRosterEntryView extends AgentActivityView {
  readonly projectId: string;
  readonly projectName: string;
}
