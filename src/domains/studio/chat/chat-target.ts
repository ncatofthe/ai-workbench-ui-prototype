import type { AgentActivityView } from '../../../view-models/AgentActivityView';
import type { ChatTarget } from '../../../view-models/StudioChat';
import { roleLabel } from '../agents/agent-role';

/**
 * Recipient options come from the project's own team (already loaded via
 * useProjectAgentsQuery — no separate fetch, no hardcoded per-project
 * role list). '@team' is always valid, including for an empty team.
 */
export function deriveChatTargets(agents: readonly AgentActivityView[]): ChatTarget[] {
  const roles = Array.from(new Set(agents.map((agent) => agent.role)));
  return ['team', ...roles];
}

export function chatTargetLabel(target: ChatTarget): string {
  return target === 'team' ? '@team' : `@${roleLabel(target).toLowerCase()}`;
}
