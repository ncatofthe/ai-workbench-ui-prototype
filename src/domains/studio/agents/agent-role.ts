import type { AgentRole } from '../../../view-models/AgentActivityView';

/**
 * Role identity color — a completely separate visual channel from status
 * color (see agent-status.ts). Backend cyan does not mean "success";
 * these are CSS custom properties already reserved in tokens.css since
 * UI-0, unused until this slice.
 */
const ROLE_META: Record<AgentRole, { label: string; colorVar: string }> = {
  architect: { label: 'Architect', colorVar: 'var(--color-role-architect)' },
  backend: { label: 'Backend', colorVar: 'var(--color-role-backend)' },
  frontend: { label: 'Frontend', colorVar: 'var(--color-role-frontend)' },
  qa: { label: 'QA', colorVar: 'var(--color-role-browser)' },
};

/** The closed set of roles this prototype models — reused by the Agents/Roles catalog page. */
export const AGENT_ROLES: readonly AgentRole[] = ['architect', 'backend', 'frontend', 'qa'];

export function roleLabel(role: AgentRole): string {
  return ROLE_META[role].label;
}

export function roleColorVar(role: AgentRole): string {
  return ROLE_META[role].colorVar;
}
