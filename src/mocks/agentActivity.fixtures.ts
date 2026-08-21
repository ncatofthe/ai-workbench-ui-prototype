import type { AgentActivityView } from '../view-models/AgentActivityView';

/**
 * Deterministic, project-scoped team fixtures — no random generation.
 * sochi-hotel is deliberately the richest one: it demonstrates every
 * honesty case the UI-4 spec calls for in a single, plausible team
 * (see inline comments). Everything not listed here returns an empty
 * team — "Команда ещё не сформирована" is a real, common answer, not an
 * edge case reserved for the Intake preview project alone.
 */
const AGENTS_BY_PROJECT: Readonly<Record<string, readonly AgentActivityView[]>> = {
  'sochi-hotel': [
    // Completed, full execution truth known, provider-confirmed cost —
    // the one case where CostKind.provider_reported_actual is shown; the
    // Gate F audit found no backend code path writes this yet, so treat
    // it as "the UI can render this state", not "this is common today".
    {
      id: 'sochi-architect',
      role: 'architect',
      status: 'completed',
      workItem: { id: 'contract-v8', title: 'Contract review' },
      runtime: 'Claude Code',
      provider: 'Anthropic',
      selectedModel: 'Claude Opus',
      resolvedModel: 'Claude Opus',
      reasoning: 'high',
      attempt: 1,
      routingReason: 'high_risk_strong_reasoning_preference',
      cost: { kind: 'provider_reported_actual', amount: 0.34 },
      lastActivityAt: '2026-08-18T10:38:00Z',
      unavailableFields: ['currentAction'],
    },
    // Working, ordinary estimated cost.
    {
      id: 'sochi-backend',
      role: 'backend',
      status: 'working',
      workItem: { id: '181', title: 'Availability API' },
      currentAction: 'Реализует валидацию эндпоинта',
      runtime: 'Claude Code',
      provider: 'Anthropic',
      selectedModel: 'Claude Sonnet',
      resolvedModel: 'Claude Sonnet',
      reasoning: 'high',
      attempt: 1,
      routingReason: 'high_risk_strong_reasoning_preference',
      cost: { kind: 'estimated', amount: 0.21 },
      lastActivityAt: '2026-08-18T10:52:00Z',
      unavailableFields: [],
    },
    // Retrying — selectedModel known, resolvedModel honestly unavailable
    // (mid-retry, runtime hasn't reported back) — per spec: "не
    // дублировать selected model", show "Недоступно" instead.
    {
      id: 'sochi-frontend',
      role: 'frontend',
      status: 'retrying',
      workItem: { id: '184', title: 'Booking flow UI' },
      currentAction: 'Повтор после сбоя сборки',
      runtime: 'Codex',
      provider: 'OpenAI',
      selectedModel: 'GPT-5',
      attempt: 2,
      routingReason: 'model_preference_unavailable',
      cost: { kind: 'unknown' },
      lastActivityAt: '2026-08-18T10:44:00Z',
      unavailableFields: ['resolvedModel', 'reasoning'],
    },
    // Browser QA — a real runtime with no LLM provider/model concept at
    // all (Playwright), not merely "unknown values" — the whole field
    // group is unavailable, honestly, not zeroed.
    {
      id: 'sochi-qa',
      role: 'qa',
      displayName: 'Browser QA',
      status: 'waiting',
      workItem: { id: '190', title: 'Mobile QA' },
      runtime: 'Playwright',
      lastActivityAt: '2026-08-18T10:20:00Z',
      unavailableFields: ['currentAction', 'provider', 'selectedModel', 'resolvedModel', 'reasoning', 'attempt', 'routingReason', 'cost'],
    },
  ],

  // Matches the UI-4 spec's own second example (Backend retrying,
  // Frontend blocked) and ties into UI-2's owner question fixture
  // ("existing auth — use it or replace?") for narrative consistency.
  'marketplace-bot': [
    {
      id: 'marketplace-backend',
      role: 'backend',
      status: 'retrying',
      workItem: { id: 'order-sync', title: 'Order sync service' },
      currentAction: 'Повторная попытка после таймаута',
      runtime: 'Claude Code',
      provider: 'Anthropic',
      selectedModel: 'Claude Sonnet',
      attempt: 3,
      reasoning: 'medium',
      routingReason: 'adaptive_reasoning_escalation',
      cost: { kind: 'estimated', amount: 0.18 },
      lastActivityAt: '2026-08-18T09:10:00Z',
      unavailableFields: ['resolvedModel'],
    },
    {
      id: 'marketplace-frontend',
      role: 'frontend',
      status: 'blocked',
      workItem: { id: 'checkout-ui', title: 'Checkout UI' },
      currentAction: 'Ждёт решения по авторизации',
      runtime: 'Codex',
      provider: 'OpenAI',
      selectedModel: 'GPT-5',
      lastActivityAt: '2026-08-18T09:00:00Z',
      unavailableFields: ['resolvedModel', 'reasoning', 'attempt', 'routingReason', 'cost'],
    },
  ],
};

export function findProjectAgentFixtures(projectId: string): readonly AgentActivityView[] {
  return AGENTS_BY_PROJECT[projectId] ?? [];
}
