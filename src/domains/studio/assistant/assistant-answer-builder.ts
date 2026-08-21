import { isAgentFieldAvailable } from '../../../view-models/AgentActivityView';
import type { AgentActivityStatus, AgentActivityView } from '../../../view-models/AgentActivityView';
import { isFieldAvailable } from '../../../view-models/StudioProjectView';
import type { StudioProjectView } from '../../../view-models/StudioProjectView';
import type { OwnerInboxItemView } from '../../../view-models/OwnerInboxItem';
import type { WorkbenchAssistantAnswerView } from '../../../view-models/WorkbenchAssistant';
import { roleLabel } from '../agents/agent-role';
import { agentStatusLabel } from '../agents/agent-status';
import { routingReasonLabel } from '../agents/routing-reason';
import { statusLabel } from '../../projects/project-status';
import { ownerAttentionLevel, pendingItems } from '../owner-inbox/owner-inbox-selectors';
import { classifyQuestion, mentionsFutureHistoryCapability } from './assistant-question-classifier';

export interface AssistantContext {
  readonly project: StudioProjectView;
  readonly agents: readonly AgentActivityView[];
  readonly ownerItems: readonly OwnerInboxItemView[];
}

function agentLabel(agent: AgentActivityView): string {
  return agent.displayName ?? roleLabel(agent.role);
}

function agentActionLabel(agent: AgentActivityView): string | undefined {
  if (agent.workItem) return agent.workItem.title;
  if (isAgentFieldAvailable(agent, 'currentAction') && agent.currentAction) return agent.currentAction;
  return undefined;
}

/** Only literal status → sentence templates — never an invented cause. */
const NARRATIVE_TEMPLATES: Partial<Record<AgentActivityStatus, (role: string, action: string | undefined) => string>> = {
  working: (role, action) => (action ? `${role} работает над ${action}.` : `${role} работает.`),
  retrying: (role, action) => (action ? `${role} выполняет повторную попытку ${action}.` : `${role} выполняет повторную попытку.`),
  waiting: (role) => `${role} ожидает.`,
  blocked: (role) => `${role} заблокирован.`,
  review: (role, action) => (action ? `${role} проверяет ${action}.` : `${role} на проверке.`),
  failed: (role) => `${role} — ошибка выполнения.`,
};

function pluralDecisions(count: number): string {
  return count === 1 ? 'решение' : 'решения';
}

function ownerAttentionLine(ownerItems: readonly OwnerInboxItemView[]): string {
  const level = ownerAttentionLevel(ownerItems);
  const count = pendingItems(ownerItems).length;
  if (level === 'blocking') return `Требуется ${count} ${pluralDecisions(count)} владельца.`;
  if (level === 'advisory') return `Есть ${count} ${pluralDecisions(count)} на рассмотрении владельца (не блокирует работу).`;
  return 'Решений владельца не требуется.';
}

export function buildProjectStatusAnswer(ctx: AssistantContext): WorkbenchAssistantAnswerView {
  const { project, agents, ownerItems } = ctx;
  const narrativeAgents = agents.filter((agent) => agent.status !== 'completed' && agent.status !== 'idle');

  const lines: string[] = [project.name];
  if (narrativeAgents.length === 0) {
    lines.push(agents.length > 0 ? 'Вся команда сейчас свободна или завершила работу.' : 'Команда ещё не сформирована.');
  } else {
    for (const agent of narrativeAgents) {
      const template = NARRATIVE_TEMPLATES[agent.status];
      const sentence = template ? template(agentLabel(agent), agentActionLabel(agent)) : `${agentLabel(agent)}: ${agentStatusLabel(agent.status)}.`;
      lines.push(sentence);
    }
  }
  lines.push(ownerAttentionLine(ownerItems));

  const knownFacts: string[] = [`Статус: ${statusLabel(project.status)}`];
  if (isFieldAvailable(project, 'phase') && project.phase) knownFacts.push(`Фаза: ${project.phase}`);
  if (project.workItems) knownFacts.push(`WorkItems: ${project.workItems.done} / ${project.workItems.total}`);
  const workingCount = agents.filter((agent) => agent.status === 'working').length;
  knownFacts.push(`Сейчас работает: ${workingCount}`);

  const unavailable: string[] = [];
  if (!isFieldAvailable(project, 'phase')) unavailable.push('Фаза проекта');
  if (!isFieldAvailable(project, 'workItems')) unavailable.push('WorkItems');

  return {
    intent: 'project_status',
    summary: lines.join('\n'),
    knownFacts,
    unavailable: unavailable.length > 0 ? unavailable : undefined,
  };
}

export function buildActiveWorkAnswer(ctx: AssistantContext): WorkbenchAssistantAnswerView {
  const working = ctx.agents.filter((agent) => agent.status === 'working');

  if (working.length === 0) {
    return {
      intent: 'active_work',
      summary: 'Сейчас никто из команды не работает активно.',
    };
  }

  const lines = working.map((agent) => {
    const action = agentActionLabel(agent);
    return action ? `${agentLabel(agent)} работает над ${action}.` : `${agentLabel(agent)} работает.`;
  });

  return {
    intent: 'active_work',
    summary: lines.join('\n'),
    sources: working.map((agent) => ({ label: `Open ${agentLabel(agent)} agent`, kind: 'agent', targetId: agent.id })),
  };
}

export function buildOwnerAttentionAnswer(ctx: AssistantContext): WorkbenchAssistantAnswerView {
  const { ownerItems } = ctx;
  const pending = pendingItems(ownerItems);

  if (pending.length === 0) {
    return { intent: 'owner_attention', summary: 'Решений владельца не требуется.' };
  }

  const blocking = pending.filter((item) => item.blocking);
  const advisory = pending.filter((item) => !item.blocking);

  const lines: string[] = [];
  for (const item of blocking) lines.push(`Блокирует: ${item.title}.`);
  for (const item of advisory) lines.push(`На рассмотрении (не блокирует): ${item.title}.`);

  const first = blocking[0] ?? advisory[0];

  return {
    intent: 'owner_attention',
    summary: lines.join('\n'),
    knownFacts: [`Блокирующих решений: ${blocking.length}`, `Остальных pending решений: ${advisory.length}`],
    sources: first ? [{ label: 'Open Owner Inbox', kind: 'owner-inbox', targetId: first.id }] : undefined,
  };
}

export function buildAgentWaitReasonAnswer(agent: AgentActivityView): WorkbenchAssistantAnswerView {
  const role = agentLabel(agent);

  if (agent.status !== 'waiting') {
    return {
      intent: 'agent_wait_reason',
      summary: `${role} сейчас не в состоянии ожидания (текущий статус: ${agentStatusLabel(agent.status)}).`,
      sources: [{ label: `Open ${role} agent`, kind: 'agent', targetId: agent.id }],
    };
  }

  // AgentActivityView has no explicit wait-reason field today (see its
  // file header) — this fallback is therefore unconditional, not a gap in
  // a check. Never invent a causal link (e.g. "waiting on Backend") that
  // the projection doesn't actually carry.
  const knownFacts = [`Статус: ${agentStatusLabel(agent.status)}`];
  const action = agentActionLabel(agent);
  if (action) knownFacts.push(`Задача: ${action}`);

  return {
    intent: 'agent_wait_reason',
    summary: `${role} находится в состоянии Waiting.\nПричина ожидания пока недоступна в текущей projection.`,
    knownFacts,
    unavailable: ['Причина ожидания'],
    sources: [{ label: `Open ${role} agent`, kind: 'agent', targetId: agent.id }],
  };
}

export function buildRoutingExplanationAnswer(agent: AgentActivityView): WorkbenchAssistantAnswerView {
  const role = agentLabel(agent);
  const hasReason = isAgentFieldAvailable(agent, 'routingReason') && agent.routingReason !== undefined;

  if (!hasReason) {
    const unavailable: string[] = ['Причина маршрутизации'];
    if (!isAgentFieldAvailable(agent, 'runtime')) unavailable.push('Runtime');
    if (!isAgentFieldAvailable(agent, 'provider')) unavailable.push('Provider');
    return {
      intent: 'routing_explanation',
      summary: `${role}: причина маршрутизации недоступна.`,
      unavailable,
      sources: [{ label: `Open ${role} agent`, kind: 'agent', targetId: agent.id }],
    };
  }

  const model = (isAgentFieldAvailable(agent, 'resolvedModel') && agent.resolvedModel) || (isAgentFieldAvailable(agent, 'selectedModel') && agent.selectedModel) || undefined;

  return {
    intent: 'routing_explanation',
    summary: `${role}`,
    knownFacts: [
      `Runtime: ${(isAgentFieldAvailable(agent, 'runtime') && agent.runtime) || 'Недоступно'}`,
      `Provider: ${(isAgentFieldAvailable(agent, 'provider') && agent.provider) || 'Недоступно'}`,
      `Model: ${model ?? 'Недоступно'}`,
      `Reason: ${routingReasonLabel(agent.routingReason!)}`,
    ],
    sources: [{ label: `Open ${role} agent`, kind: 'agent', targetId: agent.id }],
  };
}

export function buildUnknownAnswer(rawText: string): WorkbenchAssistantAnswerView {
  if (mentionsFutureHistoryCapability(rawText)) {
    return {
      intent: 'unknown',
      summary: 'Подробная история действий станет доступна после подключения Service Journal.',
    };
  }
  return { intent: 'unknown', summary: 'Недостаточно данных для ответа.' };
}

/**
 * Single entry point for both suggested-question buttons and the free-
 * text input — see suggestedQuestions() below, which generates button
 * labels this same classifier can re-derive an agent from. One
 * classification path, no button/text divergence.
 */
export function askQuestion(rawText: string, ctx: AssistantContext): WorkbenchAssistantAnswerView {
  const trimmed = rawText.trim();
  if (!trimmed) return buildUnknownAnswer(trimmed);

  const classified = classifyQuestion(trimmed, ctx.agents);
  switch (classified.intent) {
    case 'project_status':
      return buildProjectStatusAnswer(ctx);
    case 'active_work':
      return buildActiveWorkAnswer(ctx);
    case 'owner_attention':
      return buildOwnerAttentionAnswer(ctx);
    case 'agent_wait_reason':
      return classified.agent ? buildAgentWaitReasonAnswer(classified.agent) : buildUnknownAnswer(trimmed);
    case 'routing_explanation':
      return classified.agent ? buildRoutingExplanationAnswer(classified.agent) : buildUnknownAnswer(trimmed);
    case 'unknown':
    default:
      return buildUnknownAnswer(trimmed);
  }
}

export interface SuggestedQuestion {
  readonly label: string;
}

/**
 * Derived from current data, not a static list per spec — a question only
 * appears when its precondition is actually true for this project right
 * now. Order mirrors the UI-7 spec's own sketch.
 */
export function suggestedQuestions(ctx: AssistantContext): SuggestedQuestion[] {
  const questions: SuggestedQuestion[] = [{ label: 'Что происходит с проектом?' }];

  for (const agent of ctx.agents) {
    if (agent.status === 'waiting') questions.push({ label: `Почему ${agentLabel(agent)} ждёт?` });
  }

  if (ctx.agents.some((agent) => agent.status === 'working')) {
    questions.push({ label: 'Кто сейчас работает?' });
  }

  if (pendingItems(ctx.ownerItems).length > 0) {
    questions.push({ label: 'Что требует моего решения?' });
  }

  return questions;
}
