import type { RoutingReasonCode } from '../../../view-models/AgentActivityView';

/**
 * Short, human labels for the real closed routing-reason vocabulary (see
 * AgentActivityView.ts header) — never the raw reason_code string, never
 * a full policy trace.
 */
const ROUTING_REASON_LABEL: Record<RoutingReasonCode, string> = {
  explicit_preference: 'Явный выбор владельца',
  model_preference_unavailable: 'Предпочтение недоступно · выбран запасной вариант',
  model_preference_unverified: 'Предпочтение не подтверждено',
  high_risk_strong_reasoning_preference: 'Высокий риск · усиленное рассуждение',
  local_first_routine_task: 'Рутинная задача · локальный приоритет',
  compatible_optional_runtime: 'Совместимый опциональный runtime',
  adaptive_reasoning_escalation: 'Адаптивная эскалация рассуждения',
};

export function routingReasonLabel(reason: RoutingReasonCode): string {
  return ROUTING_REASON_LABEL[reason];
}
