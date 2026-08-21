import type { AgentCost, ReasoningEffort } from '../../../view-models/AgentActivityView';

const REASONING_LABEL: Record<ReasoningEffort, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export function reasoningLabel(effort: ReasoningEffort): string {
  return REASONING_LABEL[effort];
}

/**
 * Cost provenance always renders as a (label, value) pair — never a bare
 * number. "estimated" and "provider_reported_actual" are visually
 * distinct on purpose (see UI-4 spec: "Никогда $0.21 без provenance").
 */
export function costKindLabel(kind: AgentCost['kind']): string {
  switch (kind) {
    case 'estimated':
      return 'Оценка';
    case 'provider_reported_actual':
      return 'Подтверждено провайдером';
    case 'unknown':
      return 'Неизвестно';
  }
}

export function formatCostAmount(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
