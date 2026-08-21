import type { AgentActivityView, AgentRole } from '../../../view-models/AgentActivityView';

/** RU/EN keyword surface for each role — demo-scale matching, not NLP. */
const ROLE_KEYWORDS: Record<AgentRole, readonly string[]> = {
  architect: ['архитектор', 'architect'],
  backend: ['бэкенд', 'бекенд', 'backend'],
  frontend: ['фронтенд', 'фронт', 'frontend'],
  qa: ['browser qa', 'qa', 'тестир', 'качеств'],
};

/**
 * Finds the first agent whose role is literally named in `text`. Assumes
 * at most one agent per role per project (true of every current fixture);
 * with duplicates, the first match wins — an accepted simplification, not
 * a bug, per the spec's "не пытаться понимать язык идеально".
 */
export function findMentionedAgent(text: string, agents: readonly AgentActivityView[]): AgentActivityView | undefined {
  const lower = text.toLowerCase();
  const role = (Object.keys(ROLE_KEYWORDS) as AgentRole[]).find((candidate) =>
    ROLE_KEYWORDS[candidate].some((keyword) => lower.includes(keyword)),
  );
  if (!role) return undefined;
  return agents.find((agent) => agent.role === role);
}
